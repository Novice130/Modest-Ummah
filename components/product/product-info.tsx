'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Heart,
  Share2,
  Truck,
  RotateCcw,
  ShieldCheck,
  Minus,
  Plus,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToastAction } from '@/components/ui/toast';
import { StickyAddToBag, useInViewport } from '@/components/product/sticky-add-to-bag';
import { FREE_SHIPPING_THRESHOLD, RETURN_WINDOW_DAYS } from '@/lib/store-policy';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useCartStore, useWishlistStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';
import { formatPrice, cn, getImageUrl } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { findVariantByOptions } from '@/lib/variant-options';
import type { Product, StorefrontVariant } from '@/types';
import { trackProductViewed } from '@/lib/analytics';

interface ProductInfoProps {
  product: Product;
  /** Omitted by the admin builder's preview, which has no saved variants. */
  variants?: StorefrontVariant[];
  /** Phone bottom bar with "Add to bag". On for the storefront page, off in the admin preview. */
  sticky?: boolean;
}

export default function ProductInfo({ product, variants = [], sticky = false }: ProductInfoProps) {
  const mainActionRef = useRef<HTMLDivElement>(null);
  const mainActionInView = useInViewport(mainActionRef);
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '');
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.length === 1 ? product.sizes[0] : ''
  );
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { addItem, openCart } = useCartStore();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlistStore();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => trackProductViewed(product.id, product.price), [product.id, product.price]);

  const isSaved = mounted ? isInWishlist(product.id) : false;

  const hasVariants = product.productType === 'variable' && variants.length > 0;
  const sizeRequired = product.sizes?.length > 0 && !product.sizes.includes('One Size');
  const activeVariant = hasVariants
    ? findVariantByOptions(variants, { size: selectedSize, color: selectedColor })
    : undefined;
  // Every pick made, and the picks are not a variant that exists.
  const comboUnavailable = hasVariants && !activeVariant && (!sizeRequired || Boolean(selectedSize));

  // Display only: the server resolves the charged price from the variant id.
  const price = activeVariant?.price ?? product.price;
  const compareAtPrice = activeVariant
    ? activeVariant.compareAtPrice ?? (activeVariant.price === null ? product.compareAtPrice : undefined)
    : product.compareAtPrice;
  const sku = activeVariant?.sku ?? product.sku;
  const inStock = !comboUnavailable && (activeVariant ? activeVariant.inStock : product.inStock);
  const stockQuantity = activeVariant ? activeVariant.stockQuantity : product.stockQuantity;
  const lowStock =
    product.manageStock !== false && stockQuantity > 0 && stockQuantity <= product.lowStockThreshold;

  const discount =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : null;

  const handleAddToCart = ({ checkout = false }: { checkout?: boolean } = {}) => {
    if (sizeRequired && !selectedSize) {
      toast({
        title: 'Please select a size',
        description: 'Choose a size before proceeding.',
        variant: 'destructive',
      });
      return;
    }

    if (hasVariants && !activeVariant) {
      toast({
        title: 'This combination is not available',
        description: 'Choose a different size or color.',
        variant: 'destructive',
      });
      return;
    }

    const firstImage = activeVariant?.image || product.images?.[0];
    const imageSrc = firstImage ? getImageUrl(firstImage) : undefined;

    addItem({
      productId: product.id,
      variantId: activeVariant?.id,
      name: product.name,
      price,
      quantity,
      color: selectedColor || undefined,
      size: selectedSize || undefined,
      image: imageSrc,
    });

    if (checkout) {
      router.push('/checkout');
      return;
    }

    toast({
      title: 'Added to bag',
      description: product.name,
      action: (
        <ToastAction altText="View bag" onClick={openCart}>
          View bag
        </ToastAction>
      ),
    });
  };

  const handleToggleWishlist = () => {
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

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast({
        title: 'Link copied',
        description: 'Product link copied to clipboard.',
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const addLabel = !inStock ? (comboUnavailable ? 'Not available' : 'Sold out') : 'Add to bag';

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
          {product.category?.name ?? 'Modest Ummah'}
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold leading-tight text-balance">{product.name}</h1>
        <div className="flex items-baseline gap-3 flex-wrap pt-1">
          <span className="text-2xl font-bold">{formatPrice(price)}</span>
          {compareAtPrice && compareAtPrice > price && (
            <span className="text-base text-muted-foreground line-through">
              <span className="sr-only">Was </span>
              {formatPrice(compareAtPrice)}
            </span>
          )}
          {discount && discount > 0 ? <Badge variant="sale">Save {discount}%</Badge> : null}
        </div>
        <p className="flex items-center gap-2 text-sm">
          {inStock ? (
            <>
              <span aria-hidden className="w-2 h-2 rounded-full bg-success" />
              <span className="font-medium text-success">In stock, ready to ship</span>
              {lowStock && <span className="text-muted-foreground">· {stockQuantity} left</span>}
            </>
          ) : (
            <>
              <span aria-hidden className="w-2 h-2 rounded-full bg-destructive" />
              <span className="font-medium text-destructive">
                {comboUnavailable ? 'This combination is not available' : 'Sold out'}
              </span>
            </>
          )}
        </p>
      </div>

      {product.colors && product.colors.length > 0 && (
        <fieldset className="space-y-2.5">
          <legend className="flex w-full items-center justify-between text-sm mb-2.5">
            <span className="font-semibold">Colour</span>
            <span className="text-muted-foreground">{selectedColor}</span>
          </legend>
          <div className="flex gap-1 flex-wrap">
            {product.colors.map((color) => (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color.name)}
                aria-label={color.name}
                aria-pressed={selectedColor === color.name}
                title={color.name}
                className="h-11 w-11 flex items-center justify-center rounded-full"
              >
                <span
                  className={cn(
                    'h-8 w-8 rounded-full border-2 transition-shadow',
                    selectedColor === color.name
                      ? 'border-primary ring-2 ring-ring ring-offset-2 ring-offset-background'
                      : 'border-border'
                  )}
                  style={{ backgroundColor: color.value }}
                />
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {product.sizes && product.sizes.length > 0 && !product.sizes.includes('One Size') && (
        <fieldset>
          <legend className="flex w-full items-center justify-between text-sm mb-2.5">
            <span className="font-semibold">Size</span>
            {selectedSize && <span className="text-muted-foreground">{selectedSize}</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={selectedSize === size}
                className={cn(
                  'min-w-12 h-11 px-4 rounded-full text-sm font-medium border transition-colors',
                  selectedSize === size
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card border-input hover:bg-secondary'
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div ref={mainActionRef} className="space-y-3">
        <div className="flex gap-3">
          <div className="flex items-center rounded-full border border-input bg-card" role="group" aria-label="Quantity">
            <button
              type="button"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="h-12 w-11 flex items-center justify-center rounded-full hover:bg-secondary"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity(quantity + 1)}
              className="h-12 w-11 flex items-center justify-center rounded-full hover:bg-secondary"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <Button
            type="button"
            size="lg"
            className="flex-1"
            onClick={() => handleAddToCart({ checkout: false })}
            disabled={!inStock}
          >
            <ShoppingBag aria-hidden />
            {addLabel}
          </Button>
        </div>
        <Button
          type="button"
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => handleAddToCart({ checkout: true })}
          disabled={!inStock}
        >
          Buy it now
        </Button>
        <div className="flex gap-1 justify-center">
          <Button
            type="button"
            variant="ghost"
            onClick={handleToggleWishlist}
            aria-pressed={isSaved}
            className="h-11 text-muted-foreground hover:text-foreground"
          >
            <Heart aria-hidden className={cn(isSaved && 'fill-primary text-primary')} />
            {isSaved ? 'Saved' : 'Save for later'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handleShare}
            className="h-11 text-muted-foreground hover:text-foreground"
          >
            {copied ? <Check aria-hidden className="text-success" /> : <Share2 aria-hidden />}
            {copied ? 'Link copied' : 'Share'}
          </Button>
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-2 rounded-2xl bg-secondary p-3 text-center">
        <li className="flex flex-col items-center gap-1 p-1">
          <Truck aria-hidden className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold">Free shipping</span>
          <span className="text-xs text-muted-foreground">Orders over ${FREE_SHIPPING_THRESHOLD}</span>
        </li>
        <li className="flex flex-col items-center gap-1 p-1">
          <RotateCcw aria-hidden className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold">{RETURN_WINDOW_DAYS}-day returns</span>
          <span className="text-xs text-muted-foreground">Unworn, tags on</span>
        </li>
        <li className="flex flex-col items-center gap-1 p-1">
          <ShieldCheck aria-hidden className="h-5 w-5 text-primary" />
          <span className="text-xs font-bold">Secure checkout</span>
          <span className="text-xs text-muted-foreground">Paid via Stripe</span>
        </li>
      </ul>

      <Accordion type="single" collapsible defaultValue="description" className="w-full">
        <AccordionItem value="description">
          <AccordionTrigger className="text-[15px] font-semibold py-4 hover:no-underline">Details</AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground leading-relaxed space-y-2">
            {product.description ? (
              <p className="whitespace-pre-line">{product.description}</p>
            ) : (
              <p className="whitespace-pre-line">{product.shortDescription}</p>
            )}
            {product.shortDescription && product.description && (
              <p className="font-medium text-foreground whitespace-pre-line">{product.shortDescription}</p>
            )}
            {sku && <p className="text-xs">SKU: {sku}</p>}
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="shipping">
          <AccordionTrigger className="text-[15px] font-semibold py-4 hover:no-underline">
            Shipping &amp; returns
          </AccordionTrigger>
          <AccordionContent className="text-sm text-muted-foreground leading-relaxed space-y-2">
            <p>
              <strong className="text-foreground">Delivery:</strong> US standard shipping takes 5–10 business days,
              free on orders of ${FREE_SHIPPING_THRESHOLD} or more after discounts. Tracking is emailed when your
              order ships.
            </p>
            <p>
              <strong className="text-foreground">Returns:</strong> {RETURN_WINDOW_DAYS}-day returns on unworn pieces
              in their original packaging.
            </p>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {sticky && (
        <StickyAddToBag
          visible={!mainActionInView}
          price={formatPrice(price)}
          label={addLabel}
          disabled={!inStock}
          onAdd={() => handleAddToCart({ checkout: false })}
        />
      )}
    </div>
  );
}
