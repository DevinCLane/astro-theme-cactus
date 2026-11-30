export function getContentSlug(id: string): string {
	const segments = id.split("/");
	const lastSegment = segments.at(-1);
	const previousSegment = segments.at(-2);

	if (lastSegment === "index" || lastSegment === previousSegment) {
		segments.pop();
	}

	return segments.join("/");
}
