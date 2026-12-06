'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/store';
import { formatPrice, getValidImageSrc } from '@/lib/utils';
import { FREE_SHIPPING_THRESHOLD, RETURN_WINDOW_DAYS } from '@/lib/store-policy';

function GoToCheckout({ className }: { className?: string }) {
  return (
    <Button asChild size="lg" className={className}>
      <Link href="/checkout">
        Go to checkout <ArrowRight aria-hidden />
      </Link>
    </Button>
  );
}

export default function CartPageContent() {
  const { items, removeItem, updateQuantity, getSubtotal } = useCartStore();

  const subtotal = getSubtotal();
  // Display estimate only; the server prices shipping at checkout (lib/pricing.ts).
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 9.99;
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const amountToFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="text-center py-16 px-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-full bg-secondary mx-auto flex items-center justify-center mb-4 text-primary">
          <ShoppingBag aria-hidden className="h-7 w-7" />
        </div>
        <h2 className="font-heading text-3xl font-semibold mb-2">Your bag is empty</h2>
        <p className="text-muted-foreground mb-6">Abayas and statement jewellery are waiting.</p>
        <Button asChild size="lg">
          <Link href="/shop">Start shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="grid lg:grid-cols-3 gap-6 lg:gap-10 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl bg-secondary p-4">
            <p className="flex items-center gap-2 text-sm font-medium mb-2.5">
              <Truck aria-hidden className="w-4 h-4 text-primary" />
              {amountToFree === 0 ? (
                <span>Free US shipping unlocked</span>
              ) : (
                <span>
                  Add <strong>{formatPrice(amountToFree)}</strong> more for free US shipping
                </span>
              )}
            </p>
            <div
              className="w-full bg-background h-2 rounded-full overflow-hidden"
              role="progressbar"
              aria-label="Progress to free shipping"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div
                className="bg-highlight h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <ul className="divide-y border-y">
            {items.map((item) => (
              <li key={`${item.productId}-${item.variantId ?? ''}-${item.color}-${item.size}`} className="py-4 flex gap-4">
                <div className="relative w-24 sm:w-28 aspect-[4/5] bg-secondary rounded-xl overflow-hidden shrink-0">
                  {getValidImageSrc(item.image) ? (
                    <Image src={getValidImageSrc(item.image)!} alt="" fill sizes="112px" className="object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <ShoppingBag aria-hidden className="h-6 w-6" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex justify-between items-start gap-2">
                    <Link
                      href={`/product/${item.productId}`}
                      className="font-heading text-lg font-semibold leading-snug hover:text-primary line-clamp-2"
                    >
                      {item.name}
                    </Link>
                    <span className="font-bold shrink-0">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                  {(item.color || item.size) && (
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {[item.color, item.size].filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <div className="flex items-center justify-between mt-auto pt-3">
                    <div className="flex items-center rounded-full border border-input" role="group" aria-label={`Quantity of ${item.name}`}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1, item.color, item.size)}
                        className="h-11 w-11 flex items-center justify-center rounded-full hover:bg-secondary"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity + 1, item.color, item.size)}
                        className="h-11 w-11 flex items-center justify-center rounded-full hover:bg-secondary"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.color, item.size)}
                      className="inline-flex items-center gap-1.5 min-h-11 px-2 text-sm text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 aria-hidden className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="lg:sticky lg:top-28">
          <div className="rounded-2xl border bg-card p-5 md:p-6 space-y-4">
            <h2 className="font-heading text-2xl font-semibold">Summary</h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                </dt>
                <dd className="font-medium">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping (US standard)</dt>
                <dd className="font-medium">{shipping === 0 ? <span className="text-success">Free</span> : formatPrice(shipping)}</dd>
              </div>
              <div className="pt-3 border-t flex justify-between items-baseline">
                <dt className="font-bold text-base">Estimated total</dt>
                <dd className="font-bold text-xl">{formatPrice(total)}</dd>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">Tax is added at checkout.</p>
            <GoToCheckout className="w-full hidden md:inline-flex" />
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck aria-hidden className="h-4 w-4 text-primary" /> Secure checkout, paid via Stripe
              </li>
              <li className="flex items-center gap-2">
                <RotateCcw aria-hidden className="h-4 w-4 text-primary" /> {RETURN_WINDOW_DAYS}-day returns
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Phones: the primary action stays in reach. */}
      <div
        data-sticky-bar
        className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur-sm px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-3">
          <div className="shrink-0 leading-tight">
            <p className="text-xs text-muted-foreground">Estimated total</p>
            <p className="text-lg font-bold">{formatPrice(total)}</p>
          </div>
          <GoToCheckout className="flex-1" />
        </div>
      </div>
    </>
  );
}
