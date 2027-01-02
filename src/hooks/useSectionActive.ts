import { useEffect, useState, type RefObject } from 'react';

/**
 * Tracks whether a section is intersecting the viewport and the browser tab is visible.
 * Defaults to active (`true`) when IntersectionObserver is unavailable so animations never stall.
 */
export function useSectionActive(ref: RefObject<HTMLElement | null>): boolean {
  const [isIntersecting, setIsIntersecting] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsIntersecting(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          setIsIntersecting(entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const syncVisibility = () => {
      setIsTabVisible(document.visibilityState !== 'hidden');
    };

    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  return isIntersecting && isTabVisible;
}
