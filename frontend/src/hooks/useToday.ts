import { useState } from 'react';

/** The date when the screen opened, so one screen never mixes two days. */
export function useToday() {
  const [today] = useState(() => new Date());
  return today;
}
