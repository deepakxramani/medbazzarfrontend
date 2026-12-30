import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        soft: 'bg-primary-soft text-primary border border-emerald-200/70',
        secondary: 'bg-secondary text-secondary-foreground',
        outline: 'border border-border text-foreground bg-white',
        warning: 'bg-amber-50 text-amber-800 border border-amber-200/80',
        destructive: 'bg-destructive-soft text-destructive border border-red-200/70',
        info: 'bg-teal-50 text-teal-800 border border-teal-200/70',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
