import { useSyncExternalStore } from 'react';
import { readPreferences, subscribeToPreferences } from '@/utils/preferences';

export const usePreferences = () => useSyncExternalStore(subscribeToPreferences, readPreferences);
