import { useEffect, useState } from 'react';
import { readPreferences } from '@/utils/preferences';
import { isSplashDue } from '@/utils/splash';

const SHOW_MS = 3300;
const REDUCED_SHOW_MS = 900;
/** Time the curtain takes to lift. */
const LEAVE_MS = 850;

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

/** When the splash screen is up. Remembered per account, so it is shown at most once every 30 minutes. */
export function useSplash(userId: string) {
  const key = `finsight_splash:${userId}`;
  const [phase, setPhase] = useState<'shown' | 'leaving' | 'gone'>(() =>
    readPreferences().isSplashOn && isSplashDue(read(key), Date.now()) ? 'shown' : 'gone',
  );

  useEffect(() => {
    if (phase === 'gone') return;
    if (phase === 'shown') {
      try {
        localStorage.setItem(key, String(Date.now()));
      } catch {
        /* Storage is blocked: it will simply show again next time. */
      }
    }
    const isShort = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(
      () => setPhase(phase === 'shown' ? 'leaving' : 'gone'),
      phase === 'leaving' ? LEAVE_MS : isShort ? REDUCED_SHOW_MS : SHOW_MS,
    );
    return () => clearTimeout(timer);
  }, [key, phase]);

  return {
    phase,
    leave: () => setPhase((current) => (current === 'shown' ? 'leaving' : current)),
    replay: () => setPhase('shown'),
  };
}
