import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * Storefront: one filled plum pill per screen (default), everything else
 * outline, ghost or link. Classes after `admin:` restore the admin area's
 * previous look (see the admin variant in app/globals.css); keep them in sync
 * when changing a storefront class that admin also renders.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold ring-offset-background transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] motion-reduce:active:scale-100 admin:rounded-md admin:font-medium admin:transition-all',
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm admin:bg-navy-900 admin:text-white admin:hover:bg-navy-800',
        destructive:
          'bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm admin:bg-red-500 admin:text-white admin:hover:bg-red-600',
        outline:
          'border-[1.5px] border-foreground/80 bg-transparent text-foreground hover:bg-secondary admin:border admin:border-sage-300 admin:hover:bg-sage-50 admin:hover:border-sage-400',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/70 admin:bg-rose-300 admin:text-white admin:hover:bg-rose-400 admin:shadow-sm',
        ghost:
          'hover:bg-secondary hover:text-foreground admin:hover:bg-sage-50 admin:hover:text-sage-900',
        link: 'text-primary underline-offset-4 hover:underline admin:text-sage-600',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3',
        lg: 'h-12 px-7 text-base admin:h-11 admin:px-8 admin:text-sm',
        xl: 'h-14 px-10 text-base admin:h-12 admin:rounded-lg admin:text-lg',
        icon: 'h-11 w-11 admin:h-10 admin:w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
