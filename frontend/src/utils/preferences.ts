export const REMINDER_CHOICES = [3, 5, 7] as const;

export interface Preferences {
  /** How many days ahead a payment counts as coming soon. The home page promises 3. */
  reminderDays: (typeof REMINDER_CHOICES)[number];
  isSplashOn: boolean;
}

const KEY = 'finsight_preferences';
const DEFAULTS: Preferences = { reminderDays: 3, isSplashOn: true };

/** Anything unreadable falls back to the default, field by field. */
export function parsePreferences(saved: string | null): Preferences {
  try {
    const value = JSON.parse(saved ?? '{}') as Partial<Preferences> | null;
    return {
      reminderDays: REMINDER_CHOICES.find((days) => days === value?.reminderDays) ?? DEFAULTS.reminderDays,
      isSplashOn: typeof value?.isSplashOn === 'boolean' ? value.isSplashOn : DEFAULTS.isSplashOn,
    };
  } catch {
    return DEFAULTS;
  }
}

const readSaved = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/* The same object until what is saved changes, as React's external stores require. */
let cache: { saved: string | null; preferences: Preferences } | undefined;

/** Kept in this browser. */
export function readPreferences(): Preferences {
  const saved = readSaved();
  if (!cache || cache.saved !== saved) cache = { saved, preferences: parsePreferences(saved) };
  return cache.preferences;
}

const listeners = new Set<() => void>();

export function subscribeToPreferences(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function savePreferences(changes: Partial<Preferences>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readPreferences(), ...changes }));
  } catch {
    /* Storage is blocked: the choice cannot be remembered. */
  }
  listeners.forEach((listener) => listener());
}
