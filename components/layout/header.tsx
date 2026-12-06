'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ShoppingBag, Heart, User, Menu, Sun, Moon, ChevronDown } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { BrandLogo } from '@/components/layout/brand-logo';
import { useCartStore, useUIStore, useAuthStore, useWishlistStore } from '@/lib/store';
import { buildNavigation, type NavItem } from '@/lib/navigation';
import { SHIPPING_PROMISE } from '@/lib/store-policy';
import { cn } from '@/lib/utils';
import type { CategoryNode } from '@/types';

function isActive(pathname: string, href: string) {
  const path = href.split('?')[0];
  return path !== '/shop' && (pathname === path || pathname.startsWith(path + '/'));
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold leading-[18px] text-center">
      {count > 99 ? '99+' : count}
    </span>
  );
}

/** Desktop item: the submenu opens on hover and when focus moves inside it. */
function DesktopNavItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  return (
    <li className="relative group">
      <Link
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex items-center gap-1 px-3 py-3 text-[15px] font-medium transition-colors rounded-full',
          active ? 'text-primary' : 'text-foreground/80 hover:text-foreground'
        )}
      >
        {item.name}
        {item.submenu && <ChevronDown aria-hidden className="h-4 w-4 opacity-60" />}
      </Link>
      {item.submenu && (
        <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity duration-150 absolute left-0 top-full pt-1 z-50">
          <ul className="w-56 rounded-2xl border bg-card p-2 shadow-lg">
            {item.submenu.map((sub) => (
              <li key={sub.href}>
                <Link
                  href={sub.href}
                  className="block rounded-xl px-3 py-2.5 text-sm hover:bg-secondary focus-visible:bg-secondary"
                >
                  {sub.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export default function Header({ categories = [] }: { categories?: CategoryNode[] }) {
  const navigation = useMemo(() => buildNavigation(categories), [categories]);
  const pathname = usePathname() ?? '/';
  const { theme, setTheme } = useTheme();
  const { getItemCount, openCart } = useCartStore();
  const wishlistItems = useWishlistStore((state) => state.items);
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu, isSearchOpen, toggleSearch, closeSearch } =
    useUIStore();
  const { user } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  // Counts come from persisted client stores: show them only after hydration.
  const itemCount = mounted ? getItemCount() : 0;
  const wishlistCount = mounted ? wishlistItems.length : 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    closeMobileMenu();
    closeSearch();
  }, [pathname, closeMobileMenu, closeSearch]);

  const accountHref = user ? '/account' : '/auth/login';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/85">
      <div className="bg-primary text-primary-foreground text-center py-2 px-4 text-xs sm:text-[13px] font-medium tracking-wide">
        <p>{SHIPPING_PROMISE}</p>
      </div>

      <div className="container-custom">
        <div className="flex items-center justify-between gap-2 h-16 md:h-20">
          <div className="flex items-center gap-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden -ml-2"
              onClick={toggleMobileMenu}
              aria-label="Open menu"
              aria-expanded={isMobileMenuOpen}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <BrandLogo />
          </div>

          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 lg:gap-3">
              {navigation.map((item) => (
                <DesktopNavItem key={item.href} item={item} pathname={pathname} />
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1 -mr-2">
            <Button variant="ghost" size="icon" onClick={toggleSearch} aria-label="Search" aria-expanded={isSearchOpen}>
              <Search className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle dark mode"
            >
              <Sun className="h-5 w-5 dark:hidden" />
              <Moon className="h-5 w-5 hidden dark:block" />
            </Button>
            <Button variant="ghost" size="icon" className="relative hidden md:inline-flex" asChild>
              <Link href="/account/wishlist" aria-label={`Saved items${wishlistCount ? `, ${wishlistCount}` : ''}`}>
                <Heart className="h-5 w-5" />
                <CountBadge count={wishlistCount} />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" className="hidden md:inline-flex" asChild>
              <Link href={accountHref} aria-label="Account">
                <User className="h-5 w-5" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={openCart}
              aria-label={`Bag${itemCount ? `, ${itemCount} item${itemCount === 1 ? '' : 's'}` : ''}`}
            >
              <ShoppingBag className="h-5 w-5" />
              <CountBadge count={itemCount} />
            </Button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
            className="border-t bg-background overflow-hidden"
          >
            <div className="container-custom py-4">
              <form action="/shop" method="GET" role="search" className="flex gap-2">
                <label htmlFor="site-search" className="sr-only">
                  Search products
                </label>
                <Input
                  id="site-search"
                  type="search"
                  name="search"
                  placeholder="Search abayas, necklace sets, bangles…"
                  className="flex-1"
                  autoFocus
                />
                <Button type="submit" size="lg" className="h-12">
                  Search
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={isMobileMenuOpen} onOpenChange={(open) => (open ? undefined : closeMobileMenu())}>
        <SheetContent side="left" className="w-[85vw] max-w-sm p-0 flex flex-col">
          <SheetHeader className="px-5 pt-5 pb-3 border-b text-left">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <BrandLogo />
          </SheetHeader>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-1">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={closeMobileMenu}
                    className={cn(
                      'flex items-center min-h-12 px-3 rounded-xl font-heading text-xl font-semibold',
                      isActive(pathname, item.href) ? 'text-primary bg-secondary' : 'text-foreground hover:bg-secondary'
                    )}
                  >
                    {item.name}
                  </Link>
                  {item.submenu && (
                    <ul className="ml-3 mb-2 border-l pl-3">
                      {item.submenu.slice(1).map((sub) => (
                        <li key={sub.href}>
                          <Link
                            href={sub.href}
                            onClick={closeMobileMenu}
                            className="flex items-center min-h-11 px-2 rounded-lg text-[15px] text-muted-foreground hover:text-foreground hover:bg-secondary"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t px-3 py-3 grid grid-cols-3 gap-1 text-sm">
            <Link href={accountHref} onClick={closeMobileMenu} className="flex flex-col items-center gap-1 rounded-xl py-2 hover:bg-secondary">
              <User className="h-5 w-5" />
              Account
            </Link>
            <Link href="/account/wishlist" onClick={closeMobileMenu} className="flex flex-col items-center gap-1 rounded-xl py-2 hover:bg-secondary">
              <Heart className="h-5 w-5" />
              Saved{wishlistCount ? ` (${wishlistCount})` : ''}
            </Link>
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex flex-col items-center gap-1 rounded-xl py-2 hover:bg-secondary"
            >
              <Sun className="h-5 w-5 dark:hidden" />
              <Moon className="h-5 w-5 hidden dark:block" />
              <span className="dark:hidden">Dark mode</span>
              <span className="hidden dark:inline">Light mode</span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
