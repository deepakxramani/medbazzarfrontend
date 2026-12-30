import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuantityStepperProps {
  qty: number;
  onChange: (nextQty: number) => void;
  size?: 'sm' | 'md' | 'lg';
  max?: number;
  className?: string;
  addLabel?: string;
}

const sizeMap = {
  sm: {
    btn: 'h-8 px-3 text-xs rounded-lg',
    stepper: 'h-8 rounded-lg text-xs',
    iconBtn: 'h-8 w-7',
    icon: 'h-3.5 w-3.5',
    count: 'min-w-[1.5rem] text-xs',
  },
  md: {
    btn: 'h-9 px-3.5 text-sm rounded-lg',
    stepper: 'h-9 rounded-lg text-sm',
    iconBtn: 'h-9 w-8',
    icon: 'h-4 w-4',
    count: 'min-w-[2rem] text-sm',
  },
  lg: {
    btn: 'h-11 px-6 text-sm rounded-xl',
    stepper: 'h-11 rounded-xl text-base',
    iconBtn: 'h-11 w-11',
    icon: 'h-4 w-4',
    count: 'min-w-[2.5rem] text-base',
  },
};

export function QuantityStepper({
  qty,
  onChange,
  size = 'sm',
  max = 99,
  className,
  addLabel = 'Add',
}: QuantityStepperProps) {
  const s = sizeMap[size];

  if (qty <= 0) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onChange(1);
        }}
        className={cn(
          'inline-flex items-center justify-center gap-1.5 font-semibold bg-primary text-primary-foreground shadow-sm transition-all hover:bg-primary-hover active:scale-[0.97]',
          s.btn,
          className,
        )}
      >
        <ShoppingCart className={s.icon} />
        {addLabel}
      </button>
    );
  }

  return (
    <div
      className={cn(
        'inline-flex items-center justify-between bg-primary text-primary-foreground shadow-sm overflow-hidden select-none',
        s.stepper,
        className,
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(0, qty - 1))}
        aria-label="Decrease quantity"
        className={cn(
          'inline-flex items-center justify-center hover:bg-primary-hover transition-colors active:scale-95',
          s.iconBtn,
        )}
      >
        <Minus className={s.icon} />
      </button>
      <span className={cn('text-center font-bold tabular-nums', s.count)}>{qty}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, qty + 1))}
        disabled={qty >= max}
        aria-label="Increase quantity"
        className={cn(
          'inline-flex items-center justify-center hover:bg-primary-hover transition-colors disabled:opacity-50 active:scale-95',
          s.iconBtn,
        )}
      >
        <Plus className={s.icon} />
      </button>
    </div>
  );
}
