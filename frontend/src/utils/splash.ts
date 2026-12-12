/** The splash screen is shown again after this long. */
const SPLASH_EVERY_MS = 30 * 60 * 1000;

/** `lastShown` is the stored timestamp, if any. Anything unreadable counts as never shown. */
export const isSplashDue = (lastShown: string | null, now: number) =>
  !(Number(lastShown) > 0) || now - Number(lastShown) >= SPLASH_EVERY_MS;
