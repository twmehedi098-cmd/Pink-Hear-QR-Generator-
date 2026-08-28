export type { ShapeMask } from "./design";

/** SVG path data for a heart that fills a square of the given size. */
export function heartPathData(size: number): string {
  const s = size;
  return [
    `M ${s * 0.5} ${s * 0.96}`,
    `C ${s * -0.16} ${s * 0.56} ${s * 0.08} ${s * 0.02} ${s * 0.5} ${s * 0.3}`,
    `C ${s * 0.92} ${s * 0.02} ${s * 1.16} ${s * 0.56} ${s * 0.5} ${s * 0.96}`,
    "Z",
  ].join(" ");
}

export function maskClipPath(mask: "none" | "heart", size: number): string | undefined {
  if (mask !== "heart") return undefined;
  return `path("${heartPathData(size)}")`;
}
