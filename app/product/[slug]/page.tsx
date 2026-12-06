import { Fragment, Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductGallery from '@/components/product/product-gallery';
import ProductInfo from '@/components/product/product-info';
import ProductRecommendations from '@/components/product/product-recommendations';
import { fetchProductBySlugOrId } from '@/lib/actions/product.actions';
import { getProductVariantsCached } from '@/lib/catalog-cache';
import type { Product, StorefrontVariant } from '@/types';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  
  try {
    const product = await fetchProductBySlugOrId(slug);
    
    if (!product) {
      return {
        title: 'Product Not Found',
      };
    }

    // SEO fields from the product builder win; the product's own copy is the fallback.
    const title = product.metaTitle || product.name;
    const description =
      product.metaDescription || product.shortDescription || product.description?.substring(0, 160);
    const image = product.ogImage || product.images?.[0];

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: image ? [image] : [],
      },
    };
  } catch {
    return {
      title: 'Product Not Found',
    };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  
  let product: Product | null = null;
  let variants: StorefrontVariant[] = [];

  try {
    product = await fetchProductBySlugOrId(slug);
    if (product?.productType === 'variable') {
      variants = await getProductVariantsCached(product.id);
    }
  } catch (error) {
    console.error('Failed to fetch product:', error);
  }

  if (!product) {
    notFound();
  }

  // Generate JSON-LD structured data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    image: product.images,
    sku: product.sku,
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'USD',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    brand: {
      '@type': 'Brand',
      name: 'Modest Ummah',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      
      <div className="min-h-screen bg-background pt-4 pb-10 md:py-10">
        <div className="container-custom">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="text-sm mb-4 md:mb-6 overflow-x-auto scrollbar-hide py-1">
            <ol className="flex items-center gap-2 text-muted-foreground whitespace-nowrap">
              <li><a href="/" className="hover:text-foreground">Home</a></li>
              <li>/</li>
              <li><a href="/shop" className="hover:text-foreground">Shop</a></li>
            <li>/</li>
            {(product.category?.path ?? []).map((crumb) => (
              <Fragment key={crumb.id}>
                <li>
                  <a href={`/shop/${crumb.slug}`} className="hover:text-foreground">
                    {crumb.name}
                  </a>
                </li>
                <li>/</li>
              </Fragment>
            ))}
            <li className="text-foreground" aria-current="page">{product.name}</li>
          </ol>
        </nav>

        {/* Product Layout */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-10 lg:gap-16 md:items-start">
          <ProductGallery images={product.images} name={product.name} />
          <ProductInfo product={product} variants={variants} sticky />
        </div>

        {/* Product Details Tabs would go here */}

        {/* Related Products */}
        <Suspense fallback={null}>
          <ProductRecommendations product={product} />
        </Suspense>
      </div>
    </div>
  </>
);
}
