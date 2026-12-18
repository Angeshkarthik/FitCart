import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Info, RefreshCw } from 'lucide-react';
import { ApiError } from '../services/api';
import { getOrderById } from '../services/orderService';
import type { OrderConfirmationData } from '../types/cart';
import { formatCurrency } from '../utils/formatCurrency';

interface LocationState {
  order?: OrderConfirmationData;
}

export function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const state = location.state as LocationState | null;

  const stateOrder =
    state?.order && state.order._id === orderId ? state.order : null;

  const [fetchedOrder, setFetchedOrder] = useState<OrderConfirmationData | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentKey = `${orderId ?? ''}|${reloadKey}`;

  useEffect(() => {
    if (stateOrder || !orderId) return;

    const controller = new AbortController();
    const requestKey = `${orderId}|${reloadKey}`;

    getOrderById(orderId, controller.signal)
      .then((fetched) => {
        if (controller.signal.aborted) return;
        setFetchedOrder(fetched);
        setNotFound(false);
        setError(null);
        setLoadedKey(requestKey);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && (err.status === 400 || err.status === 404)) {
          setNotFound(true);
          setFetchedOrder(null);
          setError(null);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to retrieve your order confirmation.',
          );
        }
        setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [orderId, stateOrder, reloadKey]);

  const order = stateOrder ?? fetchedOrder;
  const isLoading = !stateOrder && Boolean(orderId) && loadedKey !== currentKey;

  const handleRetry = () => {
    setError(null);
    setReloadKey((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <div
        aria-label="Loading order confirmation"
        className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="space-y-4 border border-neutral-200 bg-neutral-50 p-8">
          <div className="h-6 w-44 animate-pulse bg-neutral-200" />
          <div className="h-10 w-2/3 animate-pulse bg-neutral-200" />
          <div className="h-20 w-full animate-pulse bg-neutral-200" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-extrabold text-neutral-950 uppercase">
          Unable to Load Order
        </h1>
        <p className="mt-3 text-sm text-neutral-600">{error}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 bg-neutral-950 px-6 py-3 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-6 py-3 text-xs font-bold tracking-widest text-neutral-950 uppercase hover:border-neutral-950"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!orderId || notFound || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
          Order Unavailable
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-neutral-950 uppercase">
          Order Not Found
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          The requested order reference is invalid or could not be found.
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
              Mock Payment &amp; Delivery Flow
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-4xl">
              Order Confirmed
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Your order has been verified and saved. Keep your order number below for
              reference.
            </p>
          </div>
        </div>

        {/* Reference & Status Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-6 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
              Order Number
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-neutral-950">
              {order.orderNumber}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
              Order Status
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-950">{order.orderStatus}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-wider text-neutral-500 uppercase">
              Payment Status
            </p>
            <p className="mt-1 text-sm font-semibold text-neutral-950">
              {order.paymentStatus}
            </p>
          </div>
        </div>
      </div>

      {/* Simulated Payment/Delivery Notice */}
      <div className="mt-6 flex items-start gap-3 border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
        <p>
          Simulated Payment &amp; Delivery: Your order totals were calculated on the FitCart
          server and saved to MongoDB. No real payment was charged.
        </p>
      </div>

      {/* Ordered Items + Safe Customer Summary */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="border border-neutral-200 bg-white p-6 md:col-span-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-950 uppercase">
            Ordered Products
          </h2>
          <div className="mt-4 divide-y divide-neutral-200">
            {order.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-semibold text-neutral-950">
                    {item.productName}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {formatCurrency(item.unitPrice)} × {item.quantity}
                  </p>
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
              <dt>Shipping Fee</dt>
              <dd className="font-medium text-neutral-950 tabular-nums">
                {order.shippingFee === 0 ? 'FREE' : formatCurrency(order.shippingFee)}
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
            Recipient Summary
          </h2>
          <div className="mt-4 space-y-2 text-sm text-neutral-700">
            <p className="font-semibold text-neutral-950">{order.customer.fullName}</p>
            <p>
              {order.customer.city}, {order.customer.state}
            </p>
            <p className="pt-2 text-xs text-neutral-500">
              Private contact and street address details are hidden on confirmation links for
              privacy protection.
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
