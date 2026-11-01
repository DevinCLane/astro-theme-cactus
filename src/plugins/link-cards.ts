import type { MdastPluginDefinition } from "satteri";
import { h } from "../utils/remark";

const DIRECTIVE_NAME = "link";

export function satteriLinkCardPlugin(): MdastPluginDefinition {
	return {
		name: "cactus-link-card",
		leafDirective(node) {
			if (node.name !== DIRECTIVE_NAME) return;

			const rawUrl = node.attributes?.url;
			if (!rawUrl) return;

			let url: URL;
			try {
				url = new URL(rawUrl);
			} catch {
				return;
			}
			if (url.protocol !== "https:" && url.protocol !== "http:") return;

			const id = `LC-${crypto.randomUUID()}`;
			const href = url.href;
			const host = url.hostname.replace(/^www\./, "");
			const script = h("script", {}, [
				{
					type: "text",
					value: `
					(async () => {
						const card = document.getElementById(${JSON.stringify(id)});
						if (!card) return;
						try {
							const endpoint = new URL("https://api.microlink.io/");
							endpoint.searchParams.set("url", ${JSON.stringify(href)});
							const response = await fetch(endpoint);
							if (!response.ok) throw new Error("Metadata request failed");
							const { data } = await response.json();
							if (data.title) card.querySelector(".link-card-title").textContent = data.title;
							if (data.description) card.querySelector(".link-card-description").textContent = data.description;
							if (data.image?.url) {
								const image = card.querySelector(".link-card-image");
								image.src = data.image.url;
								image.hidden = false;
							}
						} catch (error) {
							console.warn("[LINK-CARD] Could not load preview for ${host}.", error);
						}
					})();
					`,
				},
			]);

			return h("div", { id, class: "link-card" }, [
				h("a", { class: "link-card-anchor cactus-link", href, target: "_blank", rel: "noopener noreferrer" }, [
					h("img", { class: "link-card-image", alt: "", loading: "lazy", hidden: true }),
					h("span", { class: "link-card-content" }, [
						h("span", { class: "link-card-title" }, [{ type: "text", value: host }]),
						h("span", { class: "link-card-description" }, [{ type: "text", value: href }]),
						h("span", { class: "link-card-host" }, [{ type: "text", value: host }]),
					]),
				]),
				script,
			]);
		},
	};
}
