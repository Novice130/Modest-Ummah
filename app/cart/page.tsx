import type { Metadata } from 'next';
import CartPageContent from '@/components/cart/cart-page-content';

export const metadata: Metadata = {
  title: 'Your bag',
  description: 'Review your bag and go to checkout.',
};

export default function CartPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container-custom py-8 md:py-12">
        <h1 className="font-heading text-4xl md:text-5xl font-semibold mb-6 md:mb-8">Your bag</h1>
        <CartPageContent />
      </div>
    </div>
  );
}
