'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCartStore, useWishlistStore } from '@/lib/store';
import { cn, formatPrice, getImageUrl } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  index?: number;
}

function getProductImageSrc(product: Product): string | null {
  const firstImage: any = product.images?.[0];
  if (!firstImage) return null;
  return getImageUrl(firstImage);
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isSaved = mounted ? isInWishlist(product.id) : false;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isSaved) {
      removeFromWishlist(product.id);
      toast({
        title: 'Removed from saved',
        description: `${product.name} removed from your saved pieces.`,
      });
    } else {
      addToWishlist(product.id);
      toast({
        title: 'Saved',
        description: `${product.name} is in your saved pieces.`,
      });
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const imageSrc = getProductImageSrc(product);

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      color: product.colors?.[0]?.name,
      size: product.sizes?.[0],
      image: imageSrc || undefined,
    });

    // The bag drawer opening is the confirmation (it lists the item and links
    // to checkout), so no extra toast here.
    openCart();
  };

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const imageSrc = getProductImageSrc(product);
  const isBlobUrl = imageSrc?.startsWith('blob:');

  const href = `/product/${product.slug || product.id}`;

  return (
    <article className="group relative flex flex-col h-full">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-secondary">
        <Link href={href} className="absolute inset-0 block" aria-label={product.name}>
          {imageSrc && !imageError ? (
            isBlobUrl ? (
              <img
                src={imageSrc}
                alt=""
                onError={() => setImageError(true)}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            ) : (
              <Image
                src={imageSrc}
                alt=""
                fill
                onError={() => setImageError(true)}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <span className="text-xs">No image</span>
            </div>
          )}
        </Link>

        {discount && discount > 0 ? (
          <Badge variant="sale" className="pointer-events-none absolute top-2.5 left-2.5 z-10">
            {discount}% off
          </Badge>
        ) : null}

        {!product.inStock && (
          <Badge variant="outline" className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 bg-card">
            Sold out
          </Badge>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
          aria-pressed={isSaved}
          className="absolute top-1 right-1 z-10 h-11 w-11 flex items-center justify-center rounded-full"
        >
          <span className="h-8 w-8 rounded-full bg-card/95 shadow-sm flex items-center justify-center transition-transform hover:scale-110 active:scale-95 motion-reduce:transform-none">
            <Heart
              aria-hidden
              className={cn('w-4 h-4', isSaved ? 'fill-primary text-primary' : 'text-foreground')}
            />
          </span>
        </button>
      </div>

      <div className="flex flex-col flex-1 pt-3">
        <h3 className="font-heading text-[17px] sm:text-lg font-semibold leading-snug line-clamp-2">
          <Link href={href} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-[15px] sm:text-base font-bold">{formatPrice(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-sm text-muted-foreground line-through">
              <span className="sr-only">Was </span>
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <div className="mt-auto pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleQuickAdd}
            disabled={!product.inStock}
            className="w-full h-11"
            aria-label={product.inStock ? `Add ${product.name} to bag` : `${product.name} is sold out`}
          >
            {product.inStock ? 'Add to bag' : 'Sold out'}
          </Button>
        </div>
      </div>
    </article>
  );
}
