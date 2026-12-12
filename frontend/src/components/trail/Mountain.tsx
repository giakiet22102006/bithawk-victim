import { useId } from 'react';

const TONES = {
  day: { lit: ['#7fa1ef', '#4a74d8', '#2c54cf'], shade: ['#4069d3', '#1f42a8'] },
  night: { lit: ['#5f86e4', '#2f57be', '#1c3b98'], shade: ['#2b51b6', '#122a6e'] },
};

/** The folded-paper peak that the trail climbs. Its summit is at (1010, 128) in scene units. */
export function Mountain({ tone = 'day' }: { tone?: keyof typeof TONES }) {
  const id = useId();
  const { lit, shade } = TONES[tone];
  const renderStops = (colors: string[]) =>
    colors.map((color, index) => (
      <stop
        key={index}
        offset={index / (colors.length - 1)}
        className="transition-[stop-color] duration-1000"
        style={{ stopColor: color }}
      />
    ));

  return (
    <>
      <linearGradient id={`${id}-lit`} x2="0" y2="1">
        {renderStops(lit)}
      </linearGradient>
      <linearGradient id={`${id}-shade`} x2="0" y2="1">
        {renderStops(shade)}
      </linearGradient>

      {/* Lit face, shaded face, snow on both, and a lighter slab for depth. */}
      <path
        fill={`url(#${id}-lit)`}
        d="M330 860 418 772 470 742 548 640 596 618 668 520 716 500 786 388 832 362 902 252 944 226 1010 128 1060 196 1104 222 1158 318 1214 352 1274 452 1330 486 1440 620 1560 700 1740 860Z"
      />
      <path
        fill={`url(#${id}-shade)`}
        d="M1010 128 1060 196 1104 222 1158 318 1214 352 1274 452 1330 486 1440 620 1560 700 1740 860H1130L1080 742 1124 650 1046 548 1092 458 1014 372 1050 280 996 214Z"
      />
      <path
        fill="#fff"
        d="M1010 128 944 226 902 252 880 286 924 272 942 304 976 262 1000 306 1022 262 1050 280 1072 254 1098 292 1126 262 1104 222 1060 196Z"
      />
      <path fill="#cfdcfa" d="M1010 128 1060 196 1104 222 1126 262 1098 292 1072 254 1050 280 1022 262 996 214Z" />
      <path
        fill="#8fadf2"
        opacity=".45"
        d="M716 500 786 388 832 362 800 470 846 560 780 660 826 760 740 860H600L660 730 622 640Z"
      />
    </>
  );
}
