import { Suspense } from 'react';
import type { Metadata } from 'next';
import ShopContent from '@/components/shop/shop-content';
import ShopFilters from '@/components/shop/shop-filters';
import { ProductCardSkeleton } from '@/components/product/product-card-skeleton';
import { CategoryPills } from '@/components/shop/category-pills';
import { fetchCategoryTree } from '@/lib/actions/category.actions';

export const metadata: Metadata = {
  title: 'Shop All Products',
  description: 'Browse our complete collection of modest wear and jewellery.',
};

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    subcategory?: string;
    color?: string;
    size?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
    search?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const [params, categories] = await Promise.all([
    searchParams,
    fetchCategoryTree().catch(() => []),
  ]);
  
  return (
    <div className="min-h-screen bg-background">
      {/* Top Banner / Marketplace Header */}
      <div className="bg-secondary py-8 md:py-10">
        <div className="container-custom space-y-3">
          <div>
            <h1 className="font-heading text-4xl md:text-5xl font-semibold">Shop all</h1>
            <p className="text-muted-foreground mt-1">Abayas and statement jewellery.</p>
          </div>

          {/* Horizontal Category Pill Navigation */}
          {categories.length > 0 && (
            <div className="pt-2">
              <CategoryPills categories={categories} />
            </div>
          )}
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters: sidebar on desktop, a button + dialog on phones */}
          <aside className="w-full lg:w-64 shrink-0">
            <ShopFilters />
          </aside>

          {/* Products Grid */}
          <main className="flex-1">
            <Suspense
              fallback={
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-6 md:gap-x-6 md:gap-y-10">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              }
            >
              <ShopContent searchParams={params} />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
