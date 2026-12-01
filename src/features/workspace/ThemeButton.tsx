import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { THEME_NAMES, nextTheme, type ThemeChoice } from '../../lib/themeStore';
import { useThemeChoice } from './useThemeChoice';

const ICONS: Record<ThemeChoice, typeof Sun> = {
  system: Monitor,
  light: Sun,
  dark: Moon,
};

/** A single compact button that cycles System, Day and Night. */
export const ThemeButton: React.FC = () => {
  const [choice, choose] = useThemeChoice();
  const Icon = ICONS[choice];
  const next = nextTheme(choice);

  return (
    <button
      type="button"
      onClick={() => choose(next)}
      aria-label={`Theme: ${THEME_NAMES[choice]}. Switch to ${THEME_NAMES[next]}`}
      title={`Theme: ${THEME_NAMES[choice]}`}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] transition-colors hover:bg-[var(--canvas)] hover:text-[var(--ink)] cursor-pointer"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
};
