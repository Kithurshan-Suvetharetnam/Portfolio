import { useCallback, useEffect, useState } from 'react';

export type SketchbookTheme = 'day' | 'night';

const STORAGE_KEY = 'sketchbook-theme';

export function useTheme() {
  const [theme, setTheme] = useState<SketchbookTheme>(() => {
    if (typeof window === 'undefined') return 'day';
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'day' || saved === 'night') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'day' ? '#f4efe6' : '#14161c');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'day' ? 'night' : 'day'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
