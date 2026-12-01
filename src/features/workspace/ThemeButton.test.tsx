import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeButton } from './ThemeButton';

describe('ThemeButton', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('cycles System, Day and Night', () => {
    render(<ThemeButton />);

    expect(screen.getByRole('button', { name: /theme: system/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /theme: system/i }));
    expect(window.localStorage.getItem('vido.theme.v1')).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('button', { name: /theme: day/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /theme: day/i }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    fireEvent.click(screen.getByRole('button', { name: /theme: night/i }));
    expect(window.localStorage.getItem('vido.theme.v1')).toBe('system');
  });
});
