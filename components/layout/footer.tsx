'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Mail, Loader2, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { subscribeNewsletterAction } from '@/lib/actions/newsletter.actions';
import { BrandLogo } from '@/components/layout/brand-logo';
import { buildNavigation } from '@/lib/navigation';
import { SHIPPING_PROMISE } from '@/lib/store-policy';
import type { CategoryNode } from '@/types';

const helpLinks = [
  { name: 'Contact us', href: '/contact' },
  { name: 'FAQs', href: '/faq' },
  { name: 'Shipping', href: '/shipping' },
  { name: 'Returns & exchanges', href: '/returns' },
];

const aboutLinks = [
  { name: 'Our story', href: '/about' },
  { name: 'Privacy policy', href: '/privacy' },
  { name: 'Terms of service', href: '/terms' },
];

export default function Footer({ categories = [] }: { categories?: CategoryNode[] }) {
  const shopLinks = useMemo(
    () => buildNavigation(categories).map(({ name, href }) => ({ name, href })),
    [categories]
  );
  const sections = [
    { title: 'Shop', links: shopLinks },
    { title: 'Help', links: helpLinks },
    { title: 'About', links: aboutLinks },
  ];
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subscribed) return;
    setSubscribing(true);
    try {
      await subscribeNewsletterAction(email);
      setSubscribed(true);
      toast({ title: 'Subscribed!', description: 'You are on the list.' });
    } catch (err: any) {
      toast({
        title: 'Subscription failed',
        description: err?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="mt-16 bg-secondary text-foreground">
      <div className="border-b">
        <div className="container-custom py-12 md:py-14">
          <div className="max-w-xl mx-auto text-center">
            <h2 className="font-heading text-3xl md:text-4xl mb-3">New pieces, first</h2>
            <p className="text-muted-foreground mb-6">
              One email when new abayas and jewellery arrive. No spam, unsubscribe any time.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <label htmlFor="footer-newsletter-email" className="sr-only">
                Email address
              </label>
              <Input
                id="footer-newsletter-email"
                type="email"
                autoComplete="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button type="submit" size="lg" className="shrink-0 h-12" disabled={subscribing || subscribed}>
                {subscribing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : subscribed ? (
                  <Check className="h-4 w-4" />
                ) : null}
                {subscribed ? 'Subscribed' : 'Subscribe'}
              </Button>
            </form>
          </div>
        </div>
      </div>

      <div className="container-custom py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <BrandLogo className="mb-4" />
            <p className="text-muted-foreground text-sm mb-4 max-w-xs">
              Abayas and statement jewellery for the modern Muslim woman. {SHIPPING_PROMISE}.
            </p>
            <a
              href="mailto:support@modestummah.com"
              className="inline-flex items-center gap-2 text-sm text-foreground hover:text-primary min-h-11"
            >
              <Mail className="h-4 w-4" aria-hidden />
              support@modestummah.com
            </a>
          </div>

          {sections.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h3 className="font-body text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground mb-3">
                {section.title}
              </h3>
              <ul>
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center min-h-10 text-[15px] text-foreground hover:text-primary hover:underline underline-offset-4"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t">
        <div className="container-custom py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Modest Ummah. All rights reserved.</p>
            <div className="flex items-center gap-3" aria-label="Accepted cards">
              <img src="/images/payment/visa.svg" alt="Visa" className="h-6" />
              <img src="/images/payment/mastercard.svg" alt="Mastercard" className="h-6" />
              <img src="/images/payment/amex.svg" alt="American Express" className="h-6" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
