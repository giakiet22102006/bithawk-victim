type Point = [x: number, y: number];

const START: Point = [392, 838];
/** Cubic curves up the mountain face: two control points and an end point each. */
const CURVES: [Point, Point, Point][] = [
  [
    [520, 800],
    [690, 800],
    [742, 742],
  ],
  [
    [794, 684],
    [640, 650],
    [742, 606],
  ],
  [
    [844, 562],
    [930, 586],
    [926, 508],
  ],
  [
    [922, 430],
    [822, 430],
    [880, 372],
  ],
  [
    [938, 314],
    [1000, 330],
    [1008, 140],
  ],
];

export const TRAIL_PATH = `M${START.join(' ')}${CURVES.map((points) => `C${points.flat().join(' ')}`).join('')}`;

const SAMPLES_PER_CURVE = 40;

/** Points along the trail with the distance walked to reach them. */
const WALK = CURVES.flatMap(([c1, c2, end], index) => {
  const start = index === 0 ? START : CURVES[index - 1][2];
  return Array.from({ length: SAMPLES_PER_CURVE }, (_, step): Point => {
    const t = (step + 1) / SAMPLES_PER_CURVE;
    const s = 1 - t;
    const at = (axis: 0 | 1) =>
      s ** 3 * start[axis] + 3 * s * s * t * c1[axis] + 3 * s * t * t * c2[axis] + t ** 3 * end[axis];
    return [at(0), at(1)];
  });
}).reduce<{ point: Point; distance: number }[]>(
  (walk, point) => {
    const last = walk[walk.length - 1];
    const distance = last.distance + Math.hypot(point[0] - last.point[0], point[1] - last.point[1]);
    return [...walk, { point, distance }];
  },
  [{ point: START, distance: 0 }],
);

/** Where you stand after walking `progress` (0-1) of the trail. */
export function getTrailPoint(progress: number): Point {
  const target = Math.min(1, progress) * WALK[WALK.length - 1].distance;
  return (WALK.find(({ distance }) => distance >= target - 1e-6) ?? WALK[WALK.length - 1]).point;
}
