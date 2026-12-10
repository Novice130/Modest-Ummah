'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore } from '@/lib/store';
import { formatPrice, getValidImageSrc } from '@/lib/utils';
import { FOCUSABLE, wrapFocus } from '@/lib/focus-trap';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getSubtotal } = useCartStore();

  // Prevent body scroll when cart is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // A modal panel: focus moves in on open, Tab stays inside, Escape closes,
  // and focus returns to whatever opened the bag.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const target = wrapFocus(focusables, document.activeElement, e.shiftKey);
      if (target) {
        e.preventDefault();
        target.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, [isOpen, closeCart]);

  const subtotal = getSubtotal();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={closeCart}
          />

          {/* Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 px-5 border-b">
              <div className="flex items-center gap-2">
                <h2 id="cart-drawer-title" className="font-heading text-2xl font-semibold">
                  Your bag ({items.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                ref={closeRef}
                onClick={closeCart}
                aria-label="Close bag"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4 text-primary">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="font-heading text-2xl font-semibold mb-1">
                    Your bag is empty
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                    Abayas and statement jewellery are waiting.
                  </p>
                  <Button
                    onClick={closeCart}
                    asChild
                    size="lg"
                  >
                    <Link href="/shop">Start shopping</Link>
                  </Button>
                </div>
              ) : (
                items.map((item, index) => (
                  <div
                    key={`${item.productId}-${item.color}-${item.size}`}
                    className="py-3 border-b last:border-b-0"
                  >
                    <div className="flex gap-3.5">
                      {/* Thumbnail in 4:5 frame */}
                      <div className="relative w-20 aspect-[4/5] bg-secondary rounded-lg overflow-hidden shrink-0">
                        {getValidImageSrc(item.image) ? (
                          <Image
                            src={getValidImageSrc(item.image)!}
                            alt=""
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                            <ShoppingBag className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-1">
                            <h3 className="font-heading text-base font-semibold leading-snug line-clamp-2">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => removeItem(item.productId, item.color, item.size)}
                              className="-mr-2 -mt-2 h-11 w-11 shrink-0 inline-flex items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {(item.color || item.size) && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {item.color && <span>{item.color}</span>}
                              {item.color && item.size && <span> • </span>}
                              {item.size && <span>{item.size}</span>}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          {/* Quantity Stepper */}
                          <div className="flex items-center border border-input rounded-full">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity - 1,
                                  item.color,
                                  item.size
                                )
                              }
                              className="h-11 w-11 flex items-center justify-center hover:bg-secondary rounded-full"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-6 text-center text-xs font-bold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(
                                  item.productId,
                                  item.quantity + 1,
                                  item.color,
                                  item.size
                                )
                              }
                              className="h-11 w-11 flex items-center justify-center hover:bg-secondary rounded-full"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          <span className="font-bold text-sm">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-4 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t bg-background space-y-3">
                <div className="flex justify-between items-baseline text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-bold text-lg">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">Shipping and tax are calculated at checkout.</p>
                <Button onClick={closeCart} asChild size="lg" className="w-full">
                  <Link href="/checkout">
                    Go to checkout <ArrowRight aria-hidden />
                  </Link>
                </Button>
                <Button variant="outline" onClick={closeCart} asChild size="lg" className="w-full">
                  <Link href="/cart">View bag</Link>
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
