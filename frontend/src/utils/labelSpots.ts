export interface Anchor {
  x: number;
  y: number;
  width: number;
}

interface Bounds {
  left: number;
  right: number;
  top: number;
}

const HEIGHT = 54;
const GAP = 6;

/** Places to try around a flag, best first: right or left of the pole, then lower, then higher. */
const getOffsets = (width: number): [number, number][] => [
  [24, -62],
  [-width - 18, -62],
  [24, -4],
  [-width - 18, -4],
  [24, -124],
  [-width - 18, -124],
];

/**
 * Where each flag's label goes, relative to the flag, so that none covers another or leaves the bounds.
 * Undefined when there is no room for it.
 */
export function placeLabels(anchors: Anchor[], { left, right, top }: Bounds) {
  const taken: { x: number; y: number; width: number }[] = [];
  return anchors.map(({ x, y, width }) => {
    const spot = getOffsets(width).find(([dx, dy]) => {
      const box = { x: x + dx, y: y + dy };
      return (
        box.x >= left &&
        box.x + width <= right &&
        box.y >= top &&
        taken.every(
          (other) =>
            box.x >= other.x + other.width + GAP ||
            box.x + width + GAP <= other.x ||
            box.y >= other.y + HEIGHT + GAP ||
            box.y + HEIGHT + GAP <= other.y,
        )
      );
    });
    if (spot) taken.push({ x: x + spot[0], y: y + spot[1], width });
    return spot;
  });
}
