/** `clip-path` for a torn lower edge, like a till receipt. */
export const getTornEdge = (teeth: number, depth: number) =>
  `polygon(0 0, 100% 0, ${Array.from({ length: teeth + 1 }, (_, index) => {
    const x = 100 - (index * 100) / teeth;
    return `${x}% ${index % 2 === 0 ? `calc(100% - ${depth}px)` : '100%'}`;
  }).join(', ')})`;
