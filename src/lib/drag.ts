/**
 * A pointer gesture counts as a click (not a drag) when it moved less than `threshold`
 * pixels, measured as straight-line distance.
 */
export function isClick(dx: number, dy: number, threshold = 5): boolean {
  return Math.hypot(dx, dy) < threshold;
}
