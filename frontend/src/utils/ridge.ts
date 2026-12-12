export interface RidgeOptions {
  /** Same seed, same mountains. */
  seed: number;
  width: number;
  /** Where the valleys sit, how far peaks rise above them and how wide apart they are. */
  base: number;
  peak: number;
  gap: number;
  height: number;
  /** How rough the slopes are. */
  jag?: number;
}

type Point = [x: number, y: number];

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const toPath = (points: Point[]) => points.map((point) => point.map(Math.round).join(' ')).join('L');

/** Folded-paper mountains: the full silhouette, and the shaded right-hand face of every peak. */
export function createRidge({ seed, width, base, peak, gap, height, jag = 7 }: RidgeOptions) {
  const random = createRandom(seed);

  const corners: { x: number; y: number; isPeak: boolean }[] = [];
  let x = -gap * random();
  let isPeak = random() > 0.5;
  while (x < width + gap) {
    const rise = peak * (isPeak ? 0.55 + 0.45 * random() : 0.12 + 0.22 * random());
    corners.push({ x, y: base - rise, isPeak });
    x += gap * (0.55 + 0.75 * random());
    isPeak = !isPeak;
  }

  const outline: Point[] = [];
  const faces: string[] = [];
  for (let i = 0; i < corners.length - 1; i++) {
    const [from, to] = [corners[i], corners[i + 1]];
    const count = Math.max(2, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 46));
    const slope = Array.from({ length: count }, (_, step): Point => {
      const t = step / count;
      const wobble = step === 0 ? 0 : jag;
      return [
        from.x + (to.x - from.x) * t + (random() - 0.5) * wobble,
        from.y + (to.y - from.y) * t + (random() - 0.5) * wobble * 1.6,
      ];
    });
    outline.push(...slope);

    if (from.isPeak) {
      const drop = (to.y - from.y) * 1.9;
      const spine = [1, 5 / 6, 4 / 6, 3 / 6, 2 / 6, 1 / 6].map((t, step): Point => [
        from.x + gap * t * (0.1 + (step % 2 === 0 ? -0.035 : 0.07)),
        from.y + drop * t,
      ]);
      faces.push(`M${toPath([...slope, [to.x, to.y], [to.x + gap * 0.1, from.y + drop], ...spine])}Z`);
    }
  }

  return {
    silhouette: `M${toPath(outline)}L${width + gap} ${height}L${-gap} ${height}Z`,
    faces: faces.join(''),
  };
}
