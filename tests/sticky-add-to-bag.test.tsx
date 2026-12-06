import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { StickyAddToBag } from '@/components/product/sticky-add-to-bag';

const props = { visible: true, price: '$55.00', label: 'Add to bag', disabled: false, onAdd: () => {} };
const render = (p: Partial<typeof props> = {}) => renderToStaticMarkup(<StickyAddToBag {...props} {...p} />);

describe('StickyAddToBag', () => {
  it('shows the price and the primary action on phones only', () => {
    const html = render();
    expect(html).toContain('md:hidden');
    expect(html).toContain('Add to bag');
    expect(html).toContain('$55.00');
  });

  it('clears the iPhone home indicator', () => {
    expect(render()).toContain('env(safe-area-inset-bottom)');
  });

  it('marks itself so the footer gets room below it on phones', () => {
    expect(render()).toContain('data-sticky-bar');
  });

  it('slides away (not unmounted) and leaves the accessibility tree when hidden', () => {
    const html = render({ visible: false });
    expect(html).toContain('translate-y-full');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('tabindex="-1"');
  });

  it('disables the button when the product cannot be bought', () => {
    expect(render({ disabled: true, label: 'Sold out' })).toMatch(/<button[^>]*disabled=""[^>]*>[^]*Sold out/);
  });
});
