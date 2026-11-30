import { useCallback, useEffect, useState } from 'react';
import { loadTheme, setTheme, subscribeTheme, type ThemeChoice } from '../../lib/themeStore';

/** Keeps every theme control in step, wherever it lives. */
export function useThemeChoice(): [ThemeChoice, (choice: ThemeChoice) => void] {
  const [choice, setChoice] = useState<ThemeChoice>(() => loadTheme());

  useEffect(() => subscribeTheme(setChoice), []);

  const choose = useCallback((next: ThemeChoice) => setTheme(next), []);
  return [choice, choose];
}
