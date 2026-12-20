import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { runThemeTransition } from '../utils/themeTransition.js';

const STORAGE_KEY = 'foliora-theme';

// First visit: follow the device once. After that the saved choice wins.
function readInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* storage blocked: fall through to the device setting */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const choose = useCallback(
    (next) => {
      if (next === theme) return;
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* storage blocked: the choice still applies for this session */
      }
      runThemeTransition(next === 'dark' ? 'forward' : 'back', () => {
        document.documentElement.dataset.theme = next;
        flushSync(() => setTheme(next));
      });
    },
    [theme],
  );

  const toggle = useCallback(() => choose(theme === 'dark' ? 'light' : 'dark'), [choose, theme]);

  return { theme, choose, toggle };
}
