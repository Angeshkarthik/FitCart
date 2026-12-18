import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { getStoredDemoOrder } from '../services/mockOrderService';
import type { MockOrder } from '../types/cart';
import { formatCurrency } from '../utils/formatCurrency';
import { PRODUCT_FALLBACK_IMAGE } from '../data/products';

interface LocationState {
  order?: MockOrder;
}

export function OrderConfirmation() {
  const { orderRef } = useParams<{ orderRef: string }>();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const order =
    state?.order ?? (orderRef ? getStoredDemoOrder(decodeURIComponent(orderRef)) : null);

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-extrabold text-neutral-950 uppercase">
          Demo Order Not Found
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          This demo confirmation reference could not be found in your current browser session.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-2 bg-neutral-950 px-7 py-3.5 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800"
        >
          Continue Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Success Header */}
      <div className="border border-neutral-200 bg-neutral-50 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="h-9 w-9 shrink-0 text-neutral-950" />
          <div>
            <span className="inline-block bg-neutral-950 px-2.5 py-1 text-[10px] font-bold tracking-widest text-white uppercase">
              Demo Order — Not Saved to Database
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-4xl">
              Thank You! Demo Order Confirmed
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Your simulated FitCart order has been created locally. A confirmation summary is
              shown below.
            </p>
          </div>
        </div>

        {/* Reference & Status Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-6 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
              Mock Order Reference
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-neutral-950">
              {order.orderReference}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
              Demo Order Status
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-950">{order.orderStatus}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
              Payment Mode
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-950">{order.paymentStatus}</p>
          </div>
        </div>
      </div>

      {/* Notice */}
      <div className="mt-6 flex items-start gap-3 border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
        <p>
          Phase 2 Notice: This confirmation is generated client-side using{' '}
          <code>mockOrderService</code>. Backend API persistence with MongoDB will be wired in
          later phases.
        </p>
      </div>

      {/* Ordered Items + Customer Info */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="border border-neutral-200 bg-white p-6 md:col-span-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 uppercase">
            Ordered Products
          </h2>
          <div className="mt-4 divide-y divide-neutral-200">
            {order.items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                    }}
                    className="h-14 w-14 border border-neutral-200 bg-neutral-100 object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-neutral-950">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      {formatCurrency(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-bold text-neutral-950 tabular-nums">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <dl className="mt-4 space-y-2 border-t border-neutral-200 pt-4 text-sm">
            <div className="flex justify-between text-neutral-600">
              <dt>Subtotal</dt>
              <dd className="font-medium text-neutral-950 tabular-nums">
                {formatCurrency(order.subtotal)}
              </dd>
            </div>
            <div className="flex justify-between text-neutral-600">
              <dt>Delivery</dt>
              <dd className="font-medium text-neutral-950 tabular-nums">
                {order.deliveryCharge === 0 ? 'FREE' : formatCurrency(order.deliveryCharge)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-neutral-200 pt-2 text-base font-bold text-neutral-950">
              <dt>Total Amount</dt>
              <dd className="tabular-nums">{formatCurrency(order.totalAmount)}</dd>
            </div>
          </dl>
        </div>

        <div className="border border-neutral-200 bg-white p-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 uppercase">
            Delivery Details
          </h2>
          <div className="mt-4 space-y-2 text-sm text-neutral-700">
            <p className="font-semibold text-neutral-950">{order.customer.fullName}</p>
            <p>{order.customer.email}</p>
            <p>{order.customer.phone}</p>
            <p className="pt-2">
              {order.customer.street}
              <br />
              {order.customer.city}, {order.customer.state} — {order.customer.pinCode}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-neutral-950 px-7 py-3.5 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800"
        >
          Continue Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
