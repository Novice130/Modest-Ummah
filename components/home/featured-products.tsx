import { SectionHeading } from '@/components/home/section-heading';
import ProductCard from '@/components/product/product-card';
import { fetchFeaturedProducts } from '@/lib/actions/product.actions';
import type { Product } from '@/types';

export default async function FeaturedProducts() {
  let products: Product[] = [];
  let fetchError: unknown = null;

  try {
    const result = await fetchFeaturedProducts();
    products = result.items;
  } catch (error) {
    // Log the real error object instead of discarding it — a dead database
    // must look broken, not silently healthy.
    console.error('Failed to fetch featured products:', error);
    fetchError = error;
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-20 bg-secondary/60">
      <div className="container-custom">
        <SectionHeading title="Featured pieces" subtitle="Chosen by us this season" href="/shop" linkLabel="Shop all" />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
