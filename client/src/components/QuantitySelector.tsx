import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  quantity: number;
  maxStock: number;
  onChange: (nextQuantity: number) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function QuantitySelector({
  quantity,
  maxStock,
  onChange,
  size = 'md',
  disabled = false,
}: QuantitySelectorProps) {
  const isMin = quantity <= 1;
  const isMax = quantity >= maxStock;

  const buttonClasses =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : 'h-10 w-10 text-sm';

  const valueClasses =
    size === 'sm'
      ? 'h-8 w-10 text-xs'
      : 'h-10 w-12 text-sm';

  return (
    <div className="inline-flex items-center border border-neutral-300 bg-white">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || isMin}
        onClick={() => onChange(quantity - 1)}
        className={`${buttonClasses} flex items-center justify-center text-neutral-900 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-white`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span
        aria-label="Selected quantity"
        className={`${valueClasses} flex items-center justify-center border-x border-neutral-300 font-semibold text-neutral-950 tabular-nums`}
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || isMax}
        onClick={() => onChange(quantity + 1)}
        className={`${buttonClasses} flex items-center justify-center text-neutral-900 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-white`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
