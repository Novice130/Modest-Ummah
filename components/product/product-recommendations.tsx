import ProductCard from '@/components/product/product-card';
import { fetchRelatedProducts } from '@/lib/actions/product.actions';
import type { Product } from '@/types';

interface ProductRecommendationsProps {
  product: Product;
}

export default async function ProductRecommendations({ product }: ProductRecommendationsProps) {
  let relatedProducts: Product[] = [];

  try {
    relatedProducts = await fetchRelatedProducts(product.id, product.category?.id ?? null, 4);
  } catch (error) {
    console.error('Failed to fetch related products:', error);
  }

  if (relatedProducts.length === 0) return null;

  return (
    <section className="py-12 md:py-16 border-t mt-12 md:mt-16">
      <h2 className="font-heading text-3xl md:text-4xl mb-6 md:mb-8">You may also like</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
        {relatedProducts.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
    </section>
  );
}
