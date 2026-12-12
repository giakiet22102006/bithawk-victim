import type { ReactNode } from 'react';
import JourneyScene from '@/components/trail/JourneyScene';
import { cn } from '@/lib/utils';

interface JourneyBannerProps {
  progress: number | null;
  /** More room for the scene when the banner is the whole page. */
  isTall?: boolean;
  children: ReactNode;
}

export default function JourneyBanner({ progress, isTall, children }: JourneyBannerProps) {
  return (
    <section
      data-tone="paper"
      className={cn(
        'shadow-card animate-enter-rise relative isolate overflow-hidden rounded-[22px] [animation-delay:120ms] bg-[linear-gradient(#aac7fb,#d3e1fd_44%,#fff1dc)] lg:rounded-[26px]',
        isTall ? 'min-h-[36.5rem] min-[54rem]:min-h-[32.5rem]' : 'min-h-[33.5rem] min-[54rem]:min-h-88',
      )}
    >
      <JourneyScene progress={progress} />
      <div
        className={cn(
          'text-[1.0625rem] text-[#2b3a69]',
          isTall ? 'max-w-[37.5rem] px-5.5 py-7 lg:p-12' : 'max-w-[31.5rem] px-5.5 py-6 lg:px-10 lg:py-9',
        )}
      >
        {children}
      </div>
    </section>
  );
}
