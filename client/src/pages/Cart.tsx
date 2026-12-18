import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Info, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { PRODUCT_FALLBACK_IMAGE } from '../utils/productImages';
import { QuantitySelector } from '../components/QuantitySelector';
import { OrderSummary } from '../components/OrderSummary';
import { formatCurrency } from '../utils/formatCurrency';

export function Cart() {
  const {
    items,
    totals,
    syncNotices,
    clearSyncNotices,
    updateQuantity,
    removeFromCart,
  } = useCart();
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const handleQuantityChange = (productId: string, nextQuantity: number) => {
    const result = updateQuantity(productId, nextQuantity);
    if (!result.ok && result.message) {
      setErrorBanner(result.message);
    } else {
      setErrorBanner(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        {syncNotices.length > 0 && (
          <div
            role="status"
            className="mb-8 border border-neutral-300 bg-neutral-50 px-4 py-3 text-left text-xs text-neutral-700"
          >
            <div className="flex items-start justify-between gap-3">
              <ul className="list-disc space-y-1 pl-4">
                {syncNotices.map((notice, idx) => (
                  <li key={idx}>{notice}</li>
                ))}
              </ul>
              <button
                type="button"
                aria-label="Dismiss cart notices"
                onClick={clearSyncNotices}
                className="text-neutral-500 hover:text-neutral-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="mx-auto flex h-16 w-16 items-center justify-center border border-neutral-200 bg-neutral-100">
          <ShoppingBag className="h-7 w-7 text-neutral-700" />
        </div>
        <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-neutral-950 uppercase">
          Your Shopping Bag Is Empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-neutral-600">
          Add dumbbells, lifting belts, yoga gear, or gym hydration essentials to your bag to
          get started.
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
          Review Your Gear
        </p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-5xl">
          Shopping Bag ({totals.itemCount})
        </h1>
      </div>

      {syncNotices.length > 0 && (
        <div
          role="status"
          className="mt-6 flex items-start justify-between gap-3 border border-neutral-300 bg-neutral-50 px-4 py-3 text-xs text-neutral-800 sm:text-sm"
        >
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
            <ul className="space-y-1">
              {syncNotices.map((notice, idx) => (
                <li key={idx}>{notice}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            aria-label="Dismiss cart notices"
            onClick={clearSyncNotices}
            className="text-neutral-500 hover:text-neutral-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="mt-6 border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {errorBanner}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200 lg:col-span-8">
          {items.map(({ product, quantity }) => {
            const lineTotal = product.price * quantity;
            return (
              <div
                key={product.id}
                className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-4">
                  <Link
                    to={`/products/${product.id}`}
                    className="h-24 w-24 shrink-0 overflow-hidden border border-neutral-200 bg-neutral-100"
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
                      }}
                      className="h-full w-full object-cover object-center"
                    />
                  </Link>

                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
                      {product.category}
                    </p>
                    <Link
                      to={`/products/${product.id}`}
                      className="mt-1 block text-base font-semibold text-neutral-950 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-sm text-neutral-600 tabular-nums">
                      Unit price: {formatCurrency(product.price)}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      Available stock: {product.stock}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <QuantitySelector
                    size="sm"
                    quantity={quantity}
                    maxStock={product.stock}
                    onChange={(next) => handleQuantityChange(product.id, next)}
                  />

                  <div className="min-w-[88px] text-right">
                    <p className="text-sm font-bold text-neutral-950 tabular-nums">
                      {formatCurrency(lineTotal)}
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={`Remove ${product.name}`}
                    onClick={() => {
                      setErrorBanner(null);
                      removeFromCart(product.id);
                    }}
                    className="p-2 text-neutral-400 transition-colors hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <OrderSummary totals={totals}>
            <Link
              to="/checkout"
              className="flex w-full items-center justify-center gap-2 bg-neutral-950 px-6 py-3.5 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/products"
              className="mt-3 block w-full border border-neutral-300 bg-white px-6 py-3 text-center text-xs font-semibold tracking-wider text-neutral-900 uppercase transition-colors hover:border-neutral-950"
            >
              Continue Shopping
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
