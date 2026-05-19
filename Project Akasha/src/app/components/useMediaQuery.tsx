import { useState, useEffect } from "react";

/**
 * Reactive media-query hook.
 * Returns true while the given CSS media query matches.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== "undefined") return window.matchMedia(query).matches;
    return false;
  });

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    setMatches(mql.matches);
    return () => mql.removeEventListener("change", handler);
  }, [query]);

  return matches;
}

/** True when viewport is mobile-width (< 768 px) */
export function useIsMobile(): boolean {
  return useMediaQuery("(max-width: 767px)");
}

/** True when viewport is tablet-width (768 – 1024 px) */
export function useIsTablet(): boolean {
  return useMediaQuery("(min-width: 768px) and (max-width: 1024px)");
}

/** True when viewport is ≤ 1024 px (tablet or smaller) */
export function useIsTabletOrSmaller(): boolean {
  return useMediaQuery("(max-width: 1024px)");
}