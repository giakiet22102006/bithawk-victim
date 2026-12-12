import { useEffect, useRef, useState } from 'react';

/**
 * True from the first time the element is scrolled to, or past, and never false again.
 * `threshold` is the share of the element that must be visible first.
 */
export function useInView<T extends Element>(threshold = 0) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setInView(true);
        observer.disconnect();
      },
      // The huge top margin counts sections skipped by an anchor link as seen.
      { rootMargin: '99999px 0px -12% 0px', threshold },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}
