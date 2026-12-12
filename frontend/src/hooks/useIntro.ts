import { createContext, useContext } from 'react';

/** How the signed-in app opens: entrances wait while the splash screen covers the page. */
export const IntroContext = createContext({ isCovered: false, replay: () => {} });

export const useIntro = () => useContext(IntroContext);
