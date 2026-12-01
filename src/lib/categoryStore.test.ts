import { beforeEach, describe, expect, it } from 'vitest';
import { clearCategories, ensureCategories, ensureCategory, loadCategories } from './categoryStore';

describe('categoryStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates a category the first time a name is used', () => {
    const created = ensureCategory('Quality Assurance');
    expect(created).toMatchObject({ name: 'Quality Assurance', kind: 'work' });
    expect(loadCategories()).toHaveLength(1);
  });

  it('does not duplicate a category regardless of case or spacing', () => {
    ensureCategory('Quality Assurance');
    ensureCategory('  quality assurance ');
    expect(loadCategories()).toHaveLength(1);
  });

  it('adds the sheet categories in bulk and clears them', () => {
    ensureCategories(['Operations', 'Product Design']);
    expect(loadCategories().map((category) => category.name)).toEqual(['Operations', 'Product Design']);
    clearCategories();
    expect(loadCategories()).toEqual([]);
  });
});
