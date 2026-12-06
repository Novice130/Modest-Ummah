import { Truck, ShieldCheck, RefreshCw, Mail } from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD, RETURN_WINDOW_DAYS } from '@/lib/store-policy';

/** Our promise: facts the store can back, not reviews. */
const PROMISES = [
  {
    icon: Truck,
    title: 'Free US shipping',
    description: `On orders of $${FREE_SHIPPING_THRESHOLD} or more after discounts.`,
  },
  {
    icon: RefreshCw,
    title: `${RETURN_WINDOW_DAYS}-day returns`,
    description: 'Unworn items, easy returns. See our returns page.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure checkout',
    description: 'Card payments are processed by Stripe.',
  },
  {
    icon: Mail,
    title: 'Real people',
    description: (
      <>
        Questions?{' '}
        {/* <wbr>: on narrow phones the address breaks after the @, not off-screen. */}
        <a
          href="mailto:support@modestummah.com"
          className="font-medium text-foreground underline underline-offset-4 decoration-1 hover:text-primary"
        >
          support@<wbr />modestummah.com
        </a>
      </>
    ),
  },
];

export default function Features() {
  return (
    <section className="py-12 md:py-16 border-y">
      <div className="container-custom">
        <h2 className="sr-only">Our promise</h2>
        <ul className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {PROMISES.map((p) => (
            <li
              key={p.title}
              className="flex min-w-0 flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-3"
            >
              <span className="inline-flex items-center justify-center h-12 w-12 shrink-0 rounded-full bg-secondary">
                <p.icon aria-hidden className="h-5 w-5 text-primary" />
              </span>
              <div className="min-w-0">
                <h3 className="font-body text-[15px] font-bold">{p.title}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{p.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
