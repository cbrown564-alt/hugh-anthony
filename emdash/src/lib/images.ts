/**
 * Size hints for CMS photographs.
 *
 * Each photograph is offered to the browser at several widths. Without a hint the browser assumes
 * the picture fills the whole window and downloads the largest one, so every place a photograph
 * appears says how wide it is really drawn. The widths below were measured on the built pages and
 * follow the breakpoints in `public/site.css` and `public/case-study.css`; change them together.
 */

type Photo = { width?: number | null; height?: number | null } | null | undefined;

/** One layout range: from `min` px of window width upward, the frame is `width` wide and `frame` in shape (width / height). */
type Slot = { min?: number; width: `${number}px` | `${number}vw`; frame: number };

/**
 * A frame crops its photograph to fill. When the photograph is wider in shape than the frame, it is
 * drawn wider than the frame and cropped at the sides, so it needs that many more pixels across.
 */
function overflow(photo: Photo, frame: number): number {
	if (!photo?.width || !photo?.height) return 1;
	return Math.max(1, photo.width / photo.height / frame);
}

function sizes(photo: Photo, slots: Slot[]): string {
	return slots
		.map(({ min, width, frame }) => {
			const unit = width.endsWith("vw") ? "vw" : "px";
			const value = Math.ceil(parseFloat(width) * overflow(photo, frame));
			return `${min ? `(min-width: ${min}px) ` : ""}${value}${unit}`;
		})
		.join(", ");
}

/** The cover at the top of a case study. */
export function coverSizes(photo: Photo, panoramic: boolean): string {
	const wide = panoramic ? 21 / 9 : 16 / 9;
	return sizes(photo, [
		{ min: 1280, width: "1176px", frame: wide },
		{ min: 701, width: "93vw", frame: wide },
		{ width: "93vw", frame: panoramic ? wide : 4 / 3 },
	]);
}

/** A photograph in a case study's grid, by the set's column count and shape class. */
export function gridSizes(photo: Photo, columns: string | number | null | undefined, shapeClass: string): string {
	const frame = shapeClass === "shape-portrait" ? 3 / 4 : shapeClass === "shape-tall" ? 4 / 5 : 4 / 3;
	const cols = String(columns || "3");
	if (cols === "4")
		return sizes(photo, [
			{ min: 1280, width: "276px", frame },
			{ min: 761, width: "22vw", frame },
			{ width: "46vw", frame },
		]);
	if (cols === "2")
		return sizes(photo, [
			{ min: 1280, width: "576px", frame },
			{ min: 521, width: "46vw", frame },
			{ width: "93vw", frame },
		]);
	return sizes(photo, [
		{ min: 1280, width: "376px", frame },
		{ min: 821, width: "30vw", frame },
		{ min: 521, width: "46vw", frame },
		{ width: "93vw", frame },
	]);
}

/** A project card: two across, one across on a phone. */
export function cardSizes(photo: Photo): string {
	return sizes(photo, [
		{ min: 1280, width: "570px", frame: 16 / 10 },
		{ min: 721, width: "46vw", frame: 16 / 10 },
		{ width: "93vw", frame: 16 / 10 },
	]);
}

/** A featured case study on the portfolio page: beside its text, above it on a narrow window. */
export function caseRowSizes(photo: Photo): string {
	return sizes(photo, [
		{ min: 1280, width: "613px", frame: 1.6 },
		{ min: 861, width: "49vw", frame: 1.6 },
		{ width: "93vw", frame: 16 / 10 },
	]);
}

/**
 * The thumbnail beside a row of the track record, drawn 92 by 68 and cropped to fill.
 *
 * The resizer scales a photograph to fit the size asked for; it does not crop. So the size asked for
 * keeps the photograph's own shape and is just large enough to cover the frame at twice its drawn
 * size, for sharp screens. A wide photograph is therefore asked for wider than the frame.
 */
export function thumbProps(photo: Photo): { width: number; height: number; sizes: string } {
	const frame = { width: 184, height: 136 };
	if (!photo?.width || !photo?.height) return { ...frame, sizes: "92px" };
	const scale = Math.max(frame.width / photo.width, frame.height / photo.height);
	const width = Math.ceil(photo.width * scale);
	return { width, height: Math.ceil(photo.height * scale), sizes: `${Math.floor(width / 2)}px` };
}
