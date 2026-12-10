import { SectionHeading } from '@/components/home/section-heading';
import ProductCard from '@/components/product/product-card';
import { fetchNewArrivals } from '@/lib/actions/product.actions';
import type { Product } from '@/types';

/**
 * Newest products, straight from the database. No `featured` flag required —
 * anything an admin creates appears here as soon as the product action
 * revalidates `/` (see revalidateProductPaths in lib/actions/product.actions.ts).
 */
export default async function NewArrivals() {
  let products: Product[] = [];
  let failed = false;

  try {
    products = await fetchNewArrivals(8);
  } catch (error) {
    // Log the actual error rather than swallowing it, and show an honest
    // empty state instead of substituting mock products.
    console.error('[NewArrivals] Failed to fetch products:', error);
    failed = true;
  }

  if (products.length === 0) {
    return (
      <section className="py-12 md:py-20">
        <div className="container-custom">
          <h2 className="font-heading text-3xl md:text-4xl mb-2">New arrivals</h2>
          <p className="text-muted-foreground">
            {failed
              ? 'We could not load new arrivals just now. Please try again shortly.'
              : 'No products yet — check back soon.'}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 md:py-20">
      <div className="container-custom">
        <SectionHeading title="New arrivals" href="/shop?sort=newest" />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
