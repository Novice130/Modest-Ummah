import type { CategoryNode } from '@/types';

export interface NavLink {
  name: string;
  href: string;
}

export interface NavItem extends NavLink {
  submenu?: NavLink[];
}

const BRIDAL_SLUG = 'bridal-sets';

function containsSlug(nodes: CategoryNode[], slug: string): boolean {
  return nodes.some((n) => n.slug === slug || containsSlug(n.children, slug));
}

/**
 * Storefront navigation from the editable category tree, so a new category
 * (e.g. "Men") appears without a deploy. Order follows the admin's category
 * order. A parent with a single child is shown as that child ("Apparel >
 * Abayas" becomes "Abayas"); Bridal and New in are pinned after the tree.
 */
export function buildNavigation(tree: CategoryNode[]): NavItem[] {
  const items: NavItem[] = tree.map((parent) => {
    if (parent.children.length === 1) {
      const only = parent.children[0];
      return { name: only.name, href: `/shop/${only.slug}` };
    }
    const href = `/shop/${parent.slug}`;
    if (parent.children.length === 0) return { name: parent.name, href };
    return {
      name: parent.name,
      href,
      submenu: [
        { name: `All ${parent.name}`, href },
        ...parent.children.map((child) => ({ name: child.name, href: `/shop/${child.slug}` })),
      ],
    };
  });

  if (containsSlug(tree, BRIDAL_SLUG)) items.push({ name: 'Bridal', href: `/shop/${BRIDAL_SLUG}` });
  items.push({ name: 'New in', href: '/shop?sort=newest' });
  return items;
}
