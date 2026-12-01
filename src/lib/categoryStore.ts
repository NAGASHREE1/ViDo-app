import type { TaskCategory } from '../data/taskTypes';

export interface UserCategory {
  id: string;
  name: string;
  kind: TaskCategory;
}

const CATEGORY_KEY = 'vido.categories.v1';

function storage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function slug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function loadCategories(): UserCategory[] {
  const store = storage();
  if (!store) return [];
  try {
    const raw = store.getItem(CATEGORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is UserCategory =>
        Boolean(item) &&
        typeof (item as UserCategory).id === 'string' &&
        typeof (item as UserCategory).name === 'string' &&
        ['personal', 'home', 'work'].includes((item as UserCategory).kind)
    );
  } catch {
    return [];
  }
}

function saveCategories(categories: UserCategory[]): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(CATEGORY_KEY, JSON.stringify(categories));
  } catch {
    // Ignore blocked storage.
  }
}

/** Adds a category for this user only; returns the existing one when the name matches. */
export function ensureCategory(name: string, kind: TaskCategory = 'work'): UserCategory | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const categories = loadCategories();
  const existing = categories.find((category) => category.name.toLowerCase() === trimmed.toLowerCase());
  if (existing) return existing;

  const category: UserCategory = { id: `cat-${slug(trimmed)}`, name: trimmed, kind };
  saveCategories([...categories, category]);
  return category;
}

export function ensureCategories(names: string[], kind: TaskCategory = 'work'): void {
  names.forEach((name) => ensureCategory(name, kind));
}

export function clearCategories(): void {
  const store = storage();
  try {
    store?.removeItem(CATEGORY_KEY);
  } catch {
    // Ignore blocked storage.
  }
}
