import type { ReactNode } from 'react';
import type { CartTotals } from '../types/cart';
import { formatCurrency } from '../utils/formatCurrency';

interface OrderSummaryProps {
  totals: CartTotals;
  title?: string;
  children?: ReactNode;
}

export function OrderSummary({
  totals,
  title = 'ORDER SUMMARY',
  children,
}: OrderSummaryProps) {
  const qualifiesForFreeDelivery =
    totals.subtotal >= totals.freeDeliveryThreshold && totals.subtotal > 0;

  return (
    <aside className="border border-neutral-200 bg-neutral-50 p-6">
      <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 uppercase">
        {title}
      </h2>

      {totals.subtotal > 0 && (
        <div className="mt-4 border border-neutral-200 bg-white px-3.5 py-2.5 text-xs text-neutral-700">
          {qualifiesForFreeDelivery ? (
            <span className="font-medium text-neutral-950">
              You unlocked FREE standard delivery.
            </span>
          ) : (
            <span>
              Add{' '}
              <strong className="font-semibold text-neutral-950">
                {formatCurrency(totals.amountToFreeDelivery)}
              </strong>{' '}
              more for free delivery.
            </span>
          )}
        </div>
      )}

      <dl className="mt-5 space-y-3 border-t border-neutral-200 pt-4 text-sm">
        <div className="flex items-center justify-between text-neutral-600">
          <dt>Items ({totals.itemCount})</dt>
          <dd className="font-medium text-neutral-950 tabular-nums">
            {formatCurrency(totals.subtotal)}
          </dd>
        </div>
        <div className="flex items-center justify-between text-neutral-600">
          <dt>Delivery</dt>
          <dd className="font-medium text-neutral-950 tabular-nums">
            {totals.subtotal === 0
              ? formatCurrency(0)
              : totals.deliveryCharge === 0
                ? 'FREE'
                : formatCurrency(totals.deliveryCharge)}
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-bold text-neutral-950">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatCurrency(totals.totalAmount)}</dd>
        </div>
      </dl>

      {children && <div className="mt-6">{children}</div>}
    </aside>
  );
}
