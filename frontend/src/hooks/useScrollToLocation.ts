import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/** Scroll to the section named in the URL hash, or to the top when a new page opens. */
export function useScrollToLocation() {
  const { hash, key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [hash, key, navigationType]);
}
