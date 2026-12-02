import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-secondary text-secondary-foreground admin:bg-sage-300 admin:text-navy-900',
        secondary:
          'border-transparent bg-secondary text-foreground admin:bg-rose-300 admin:text-white',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground admin:bg-red-500 admin:text-white',
        outline: 'text-foreground border-border admin:border-sage-300',
        /** Sale / "Save x%" on the storefront. */
        sale: 'border-transparent bg-primary text-primary-foreground',
        // navy/gold are returned by lib/order-status (shared with admin).
        navy: 'border-transparent bg-primary text-primary-foreground admin:bg-navy-900 admin:text-white',
        gold: 'border-transparent bg-highlight/25 text-foreground admin:bg-gold-200 admin:text-mocha-700',
        success: 'border-transparent bg-success text-success-foreground admin:bg-green-500 admin:text-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
