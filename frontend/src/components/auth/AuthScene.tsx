import Hawk from '@/components/Hawk';
import Logo from '@/components/Logo';
import { RidgeLayers } from '@/components/Ridges';
import Stars from '@/components/Stars';
import { Mountain } from '@/components/trail/Mountain';
import TrailFlag from '@/components/trail/TrailFlag';
import { TRAIL_PATH } from '@/components/trail/trailRoute';
import { cn } from '@/lib/utils';

const WIDTH = 1900;
const HEIGHT = 860;
/** How far the returning member has walked. */
const LAST_STOP = 0.44;

/** Cross-fades between the two moods as the visitor switches page. */
const fade = (isShown: boolean) => cn('transition-opacity duration-700', !isShown && 'opacity-0');

interface AuthSceneProps {
  /** Members return at night, part-way up. Newcomers start in the morning, at the foot of the trail. */
  mood: 'returning' | 'starting';
}

export default function AuthScene({ mood }: AuthSceneProps) {
  const isReturning = mood === 'returning';
  return (
    <div
      data-tone={isReturning ? 'night' : 'ice'}
      className="relative isolate h-65 overflow-hidden lg:mt-4 lg:ml-4 lg:h-auto lg:rounded-t-[30px]"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(#0a1230,#13296a_26%,#2f5abf_50%,#8fb0f4_66%,#ffe3bf_82%)]"
      />
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 -z-10 bg-[linear-gradient(#a9c6fb,#cfdffd_34%,#eef4ff_62%,#fff3e2)] duration-1000',
          fade(!isReturning),
        )}
      />
      <Stars className={cn('h-[46%]', fade(isReturning))} />

      <svg
        aria-hidden
        viewBox="487 -330 997 1190"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute -top-10 -right-17.5 -z-10 h-[465px] w-[390px] lg:inset-0 lg:size-full"
      >
        <radialGradient id="auth-glow">
          <stop stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <circle cx="1010" cy="330" r="340" fill="url(#auth-glow)" className={fade(!isReturning)} />
        <g opacity=".85" className="hidden lg:inline">
          <RidgeLayers
            width={WIDTH}
            height={HEIGHT}
            layers={[{ seed: 88, base: 620, peak: 330, gap: 230, lit: '#a9c1f6', shade: '#86a5ec', fade: '#dfe9fd' }]}
          />
        </g>
        <Mountain tone={isReturning ? 'night' : 'day'} />

        <path
          d={TRAIL_PATH}
          fill="none"
          stroke="#fff"
          strokeOpacity=".9"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="1 15"
        />
        <path
          d={TRAIL_PATH}
          pathLength={1}
          fill="none"
          stroke="#f0a43a"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="1"
          strokeDashoffset={1 - (isReturning ? LAST_STOP : 0)}
          className={cn('transition-[stroke-dashoffset,opacity] duration-1000', !isReturning && 'opacity-0')}
        />
        <g className="hidden lg:inline">
          <g className={fade(isReturning)}>
            <TrailFlag progress={LAST_STOP} title="Lần trước" label="Bạn dừng ở đây" side="right" scale={1.22} />
          </g>
          <g className={fade(!isReturning)}>
            <TrailFlag progress={0.3} title="Hôm nay" label="Tạo tài khoản" side="right" scale={1.22} />
          </g>
          <TrailFlag progress={1} title="Đích đến" label="Ngày hết nợ" side="left" scale={1.22} isSummit />
        </g>
        <RidgeLayers
          width={WIDTH}
          height={HEIGHT}
          layers={[{ seed: 17, base: 870, peak: 130, gap: 190, lit: '#ffffff', shade: '#dbe5fb', fade: '#ffffff' }]}
        />
      </svg>

      <div className="short:pt-6 px-5 pt-4 lg:px-10 lg:pt-8">
        <Logo />
        <div className="type-display short:mt-2 short:text-[1.75rem] grid mt-2 text-[1.45rem] leading-tight  *:col-start-1 *:row-start-1 lg:mt-13 lg:text-[clamp(1.9rem,3vw,2.75rem)] lg:leading-[1.15]">
          <p
            aria-hidden={!isReturning}
            className={cn('short:max-w-none max-w-[12.5em] text-balance text-white', fade(isReturning))}
          >
            Mỗi kỳ trả, bạn lại gần đỉnh hơn.
          </p>
          <p
            aria-hidden={isReturning}
            className={cn('text-night short:max-w-none max-w-[12.5em] text-balance', fade(!isReturning))}
          >
            Đường lên đỉnh bắt đầu từ hôm nay.
          </p>
        </div>
      </div>
      <Hawk
        shade="light"
        className="animate-soar absolute top-16 right-5 w-14.5 -rotate-15 drop-shadow-[0_18px_20px_rgb(8_16_48/0.35)] lg:top-[30%] lg:right-[9%] lg:w-32"
      />
    </div>
  );
}
