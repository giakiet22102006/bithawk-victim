import { useId, type KeyboardEvent } from 'react';
import Hawk from '@/components/Hawk';
import { RidgeLayers } from '@/components/Ridges';
import { Mountain } from '@/components/trail/Mountain';
import TrailFlag from '@/components/trail/TrailFlag';
import { getTrailPoint, TRAIL_PATH } from '@/components/trail/trailRoute';
import { CLIMB_BACK, CLIMB_FRONT } from '@/constants/scenery';
import { cn } from '@/lib/utils';
import { formatMonth } from '@/utils/date';
import { placeLabels } from '@/utils/labelSpots';
import type { RepaymentPlan } from '@/utils/plan';

/* Wide: the mountain stands right of the controls. Narrow: it has the whole width, with bigger flags and no labels. */
const WIDE = { viewBox: '-180 0 1500 860', scale: 1 };
const NARROW = { viewBox: '330 30 960 830', scale: 1.35 };
const LABEL_BOUNDS = { left: 540, right: 1310, top: 10 };

/** Early flags would sit behind the front ridge, so the climb starts a little way up. */
const along = (month: number, months: number) => (month >= months ? 1 : 0.16 + (month / months) * 0.76);

interface PlanSceneProps {
  /** Null when the plan never ends: there is no summit to flag. */
  plan: RepaymentPlan | null;
  isWide: boolean;
  onHighlight: (debtIds: string[]) => void;
  onPick: (debtId: string) => void;
}

/** The plan as a climb: one numbered flag for every debt paid off. */
export default function PlanScene({ plan, isWide, onHighlight, onPick }: PlanSceneProps) {
  const glowId = useId();
  const view = isWide ? WIDE : NARROW;
  const order = plan?.order ?? [];
  const stops = [...new Set(order.map(({ month }) => month))].map((month) => {
    const cleared = order.map((item, index) => ({ ...item, place: index + 1 })).filter((item) => item.month === month);
    const names = cleared.map(({ debt }) => debt.name).join(', ');
    const isSummit = month === plan?.months;
    return {
      ids: cleared.map(({ debt }) => debt.id),
      isSummit,
      progress: along(month, plan?.months ?? month),
      title: isSummit ? `Hết nợ: tháng ${formatMonth(month)}` : `Tháng ${formatMonth(month)}`,
      label: isSummit ? `Khoản cuối: ${names}` : `Xong ${names}`,
      badge: isSummit ? undefined : cleared.map(({ place }) => place).join(', '),
    };
  });
  const spots = placeLabels(
    stops.map(({ progress, label }) => {
      const [x, y] = getTrailPoint(progress);
      return { x, y, width: TrailFlag.getLabelWidth(label) };
    }),
    LABEL_BOUNDS,
  );
  const [hawkX, hawkY] = getTrailPoint(0.14);

  return (
    <svg
      role="group"
      aria-label="Đường lên đỉnh, mỗi cờ là một khoản nợ được trả xong"
      viewBox={view.viewBox}
      preserveAspectRatio="xMaxYMax slice"
      className={cn('block w-full', isWide ? 'absolute inset-0 -z-10 h-full' : 'h-90')}
    >
      <radialGradient id={glowId}>
        <stop stopColor="#fff" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <circle cx="1010" cy="330" r="380" fill={`url(#${glowId})`} />
      <RidgeLayers {...CLIMB_BACK} />
      <Mountain />
      <path d={TRAIL_PATH} fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" />
      <path
        d={TRAIL_PATH}
        pathLength={1}
        fill="none"
        stroke="#f0a43a"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="1"
        className="animate-enter-draw [animation-delay:300ms]"
      />
      <RidgeLayers {...CLIMB_FRONT} />

      {stops.map(({ ids, ...stop }, index) => {
        const press = () => {
          onHighlight(ids);
          onPick(ids[0]);
        };
        return (
          <g
            key={stop.isSummit ? 'summit' : index}
            role="button"
            tabIndex={0}
            aria-label={`${stop.title}. ${stop.label}`}
            className="cursor-pointer outline-none focus-visible:brightness-90"
            onClick={press}
            onKeyDown={(event: KeyboardEvent) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              press();
            }}
            onPointerEnter={() => onHighlight(ids)}
            onPointerLeave={() => onHighlight([])}
            onFocus={() => onHighlight(ids)}
            onBlur={() => onHighlight([])}
          >
            <TrailFlag
              {...stop}
              side="right"
              scale={view.scale}
              labelAt={isWide ? (spots[index] ?? null) : null}
              delay={550 + index * 280}
            />
          </g>
        );
      })}

      <g transform={`translate(${hawkX} ${hawkY})`}>
        <g className="animate-bob">
          <Hawk shade="light" x="-58" y="-118" width="116" height="86" />
        </g>
      </g>
    </svg>
  );
}
