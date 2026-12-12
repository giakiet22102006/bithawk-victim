import { useEffect, useRef } from 'react';
import Hawk from '@/components/Hawk';
import Ridges from '@/components/Ridges';
import Stars from '@/components/Stars';
import { DAWN_FAR, DAWN_MIDDLE, NIGHT_FOOTHILLS } from '@/constants/scenery';
import { SITE_NAME, SITE_SLOGAN } from '@/constants/site';
import { cn } from '@/lib/utils';

const TRAIL = 'M6 46C50 52 76 22 120 30s54 20 92 8 40-26 62-28';

interface SplashScreenProps {
  /** Given name of the person arriving. */
  name: string;
  /** The curtain is lifting. */
  isLeaving: boolean;
  onLeave: () => void;
}

/**
 * The brand's entrance to the app: night mountains, the paper hawk folding together, then the whole sky lifts like a
 * curtain. A press anywhere or Esc skips it.
 */
export default function SplashScreen({ name, isLeaving, onLeave }: SplashScreenProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={`${SITE_NAME} đang mở`}
      onClick={onLeave}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        onLeave();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onLeave();
      }}
      className={cn(
        'fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none cursor-pointer overflow-visible border-0 bg-transparent p-0 text-white transition-[translate] duration-[850ms] ease-[cubic-bezier(0.7,0,0.2,1)] backdrop:bg-transparent',
        isLeaving && '-translate-y-[calc(100%+5.25rem)] cursor-default',
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 isolate overflow-hidden bg-[linear-gradient(#070d24,#11225a_34%,#2349a8_66%,#6e95e8_86%,#ffd9a6)]"
      >
        <Stars className="animate-twinkle z-0" />
        <Ridges {...DAWN_FAR} className="animate-ridge-up min-h-[26rem] opacity-55 [animation-delay:50ms]" />
        <Ridges {...DAWN_MIDDLE} className="animate-ridge-up min-h-80 translate-y-16 [animation-delay:180ms]" />
        <Ridges {...NIGHT_FOOTHILLS} className="animate-ridge-up min-h-44 [animation-delay:320ms]" />
      </div>
      {/* The ridge that trails the curtain as it lifts. */}
      <svg
        viewBox="0 0 1600 80"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute top-[calc(100%-1px)] left-0 h-20 w-full"
      >
        <path
          className="fill-night"
          d="M0 0H1600V18L1490 46 1412 28 1300 72 1210 40 1092 58 980 22 868 66 742 34 640 54 512 20 404 70 300 38 196 56 96 24 0 48Z"
        />
      </svg>
      <button
        type="button"
        onClick={onLeave}
        className="absolute top-4.5 right-4.5 z-10 min-h-10 cursor-pointer rounded-[11px] border border-white/30 bg-white/8 px-4 font-semibold hover:bg-white/16"
      >
        Bỏ qua
      </button>

      <div
        className={cn(
          'relative grid h-full -translate-y-[6vh] content-center justify-items-center p-6 text-center transition-[opacity,translate] duration-500',
          isLeaving && '-translate-y-[16vh] opacity-0',
        )}
      >
        <div className="relative mb-4.5 w-[min(13rem,44vw)]">
          <span className="animate-enter-pop absolute inset-[-35%_-20%] bg-[radial-gradient(closest-side,rgb(255_255_255/0.34),transparent)] [animation-delay:700ms] [animation-duration:1200ms]" />
          <div className="animate-bob [animation-delay:1300ms] [animation-duration:2.2s]">
            <Hawk shade="light" isAssembling className="relative w-full drop-shadow-[0_26px_30px_rgb(3_8_30/0.55)]" />
          </div>
        </div>
        <p
          aria-label={SITE_NAME}
          className="type-display flex overflow-hidden py-1 text-[clamp(3rem,11vw,5.6rem)] leading-[1.1]"
        >
          {[...SITE_NAME].map((letter, index) => (
            <span
              key={index}
              aria-hidden
              className="animate-letter"
              style={{ animationDelay: `${720 + index * 50}ms` }}
            >
              {letter}
            </span>
          ))}
        </p>
        <p className="animate-enter-rise text-[clamp(1rem,2.6vw,1.25rem)] text-[#d3dffb] [animation-delay:1250ms]">
          {SITE_SLOGAN}
        </p>
        <p className="animate-enter-rise mt-6.5 font-semibold [animation-delay:1600ms]">
          Chào {name}, đang mở kế hoạch của bạn
        </p>
        <svg
          viewBox="0 0 300 54"
          fill="none"
          strokeLinecap="round"
          aria-hidden
          className="animate-enter-rise mt-2.5 h-13.5 w-[min(18.75rem,70vw)] overflow-visible [animation-delay:1300ms]"
        >
          <path d={TRAIL} stroke="#fff" strokeWidth="3" strokeDasharray="1 9" opacity=".75" />
          <path
            d={TRAIL}
            pathLength={1}
            strokeDasharray="1"
            stroke="var(--color-cost)"
            strokeWidth="4"
            className="animate-enter-draw [animation-delay:1350ms]"
          />
          <g transform="translate(274 10)">
            <g className="animate-enter-pop [animation-delay:2800ms]">
              <path d="M0 0V-24" stroke="#fff" strokeWidth="3" />
              <path d="M1-25l18 6-18 7Z" className="fill-cost" />
            </g>
          </g>
        </svg>
      </div>
    </dialog>
  );
}
