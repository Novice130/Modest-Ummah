import { describe, expect, it } from 'vitest';
import { buildNavigation } from '@/lib/navigation';
import type { CategoryNode } from '@/types';

const node = (slug: string, name: string, children: CategoryNode[] = []): CategoryNode => ({
  id: slug, slug, name, parentId: null, description: '', image: null, position: 0, children,
});

const jewellery = node('jewellery', 'Jewellery', [
  node('necklace-sets', 'Necklace Sets'),
  node('bridal-sets', 'Bridal Sets'),
  node('bracelets', 'Bracelets'),
  node('bangles-cuffs', 'Bangles & Cuffs'),
  node('rings', 'Rings'),
  node('brooches', 'Brooches'),
]);
const apparel = node('apparel', 'Apparel', [node('abayas', 'Abayas')]);
const tree = [jewellery, apparel];
const names = (t: CategoryNode[]) => buildNavigation(t).map((i) => i.name);

describe('buildNavigation', () => {
  it('builds Jewellery, Abayas, Bridal, New in from the live tree', () => {
    expect(names(tree)).toEqual(['Jewellery', 'Abayas', 'Bridal', 'New in']);
  });

  it('a parent with several children gets a submenu that starts with "All"', () => {
    const nav = buildNavigation(tree);
    expect(nav[0].href).toBe('/shop/jewellery');
    expect(nav[0].submenu?.[0]).toEqual({ name: 'All Jewellery', href: '/shop/jewellery' });
    expect(nav[0].submenu).toHaveLength(7);
  });

  it('a parent with one child is replaced by the child', () => {
    const abayas = buildNavigation(tree)[1];
    expect(abayas).toEqual({ name: 'Abayas', href: '/shop/abayas' });
  });

  it('pins Bridal and New in', () => {
    const nav = buildNavigation(tree);
    expect(nav.find((i) => i.name === 'Bridal')?.href).toBe('/shop/bridal-sets');
    expect(nav.find((i) => i.name === 'New in')?.href).toBe('/shop?sort=newest');
  });

  it('takes a new top-level category without code changes', () => {
    expect(names([...tree, node('men', 'Men')])).toEqual(['Jewellery', 'Abayas', 'Men', 'Bridal', 'New in']);
  });

  it('omits Bridal when no bridal-sets category exists', () => {
    expect(names([apparel])).toEqual(['Abayas', 'New in']);
    expect(names([])).toEqual(['New in']);
  });
});
