import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ShopContent from '@/components/shop/shop-content';
import ShopFilters from '@/components/shop/shop-filters';
import { ProductCardSkeleton } from '@/components/product/product-card-skeleton';
import { CategoryPills } from '@/components/shop/category-pills';
import { fetchCategoryTree } from '@/lib/actions/category.actions';
import type { CategoryNode } from '@/types';

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<{
    tag?: string;
    color?: string;
    size?: string;
    price?: string;
    sort?: string;
    page?: string;
    search?: string;
  }>;
}

/** Depth-first lookup by slug across the whole tree. */
function findBySlug(nodes: CategoryNode[], slug: string): CategoryNode | null {
  for (const node of nodes) {
    if (node.slug === slug) return node;
    const hit = findBySlug(node.children, slug);
    if (hit) return hit;
  }
  return null;
}

function flatten(nodes: CategoryNode[]): CategoryNode[] {
  return nodes.flatMap((n) => [n, ...flatten(n.children)]);
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const node = findBySlug(await fetchCategoryTree(), category);

  if (!node) return { title: 'Shop' };

  const children = node.children.map((c) => c.name).join(', ');
  return {
    title: `Shop ${node.name}`,
    description:
      node.description ||
      `Browse our ${node.name.toLowerCase()} collection.${children ? ` ${children} and more.` : ''}`,
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { category } = await params;
  const [search, tree] = await Promise.all([
    searchParams,
    fetchCategoryTree().catch(() => []),
  ]);
  const node = findBySlug(tree, category);

  // An unknown slug is a 404, not a soft "not found" page
  if (!node) notFound();

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-secondary py-8 md:py-10">
        <div className="container-custom space-y-3">
          <div>
            <h1 className="font-heading text-4xl md:text-5xl font-semibold">{node.name}</h1>
            {node.description && (
              <p className="text-muted-foreground mt-1 max-w-2xl">{node.description}</p>
            )}
          </div>

          {/* Horizontal Category Pill Navigation */}
          {tree.length > 0 && (
            <div className="pt-2">
              <CategoryPills categories={tree} activeSlug={category} />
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
              <ShopContent searchParams={{ ...search, category }} />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  const tree = await fetchCategoryTree();
  return flatten(tree).map((node) => ({ category: node.slug }));
}
