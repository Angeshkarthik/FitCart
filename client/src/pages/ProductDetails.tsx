import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, RefreshCw, ShoppingBag } from 'lucide-react';
import { ApiError } from '../services/api';
import { getProductById, getProductsByCategory } from '../services/productService';
import type { Product } from '../types/product';
import { PRODUCT_FALLBACK_IMAGE } from '../utils/productImages';
import { useCart } from '../hooks/useCart';
import { QuantitySelector } from '../components/QuantitySelector';
import { ProductCard } from '../components/ProductCard';
import { formatCurrency } from '../utils/formatCurrency';

export function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items, addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [prevId, setPrevId] = useState(id);
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null,
  );

  if (id !== prevId) {
    setPrevId(id);
    setQuantity(1);
    setFeedback(null);
  }

  const currentKey = `${id ?? ''}|${reloadKey}`;

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();
    const requestKey = `${id}|${reloadKey}`;

    getProductById(id, controller.signal)
      .then(async (fetched) => {
        if (controller.signal.aborted) return;
        setProduct(fetched);
        setNotFound(false);
        setError(null);
        setLoadedKey(requestKey);

        try {
          const categoryItems = await getProductsByCategory(
            fetched.category,
            controller.signal,
          );
          if (!controller.signal.aborted) {
            setRelatedProducts(
              categoryItems.filter((item) => item.id !== fetched.id).slice(0, 4),
            );
          }
        } catch {
          // Related products are supplementary; ignore non-critical errors
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && (err.status === 400 || err.status === 404)) {
          setNotFound(true);
          setProduct(null);
          setError(null);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load product details from the server.',
          );
        }
        setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const isLoading = Boolean(id) && loadedKey !== currentKey;

  const handleRetry = () => {
    setError(null);
    setReloadKey((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <div
        aria-label="Loading product details"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="h-4 w-24 animate-pulse bg-neutral-200" />
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="aspect-square w-full animate-pulse bg-neutral-200" />
          <div className="space-y-4 py-8">
            <div className="h-3 w-40 animate-pulse bg-neutral-200" />
            <div className="h-10 w-3/4 animate-pulse bg-neutral-200" />
            <div className="h-7 w-28 animate-pulse bg-neutral-200" />
            <div className="h-24 w-full animate-pulse bg-neutral-200" />
            <div className="h-12 w-full animate-pulse bg-neutral-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl font-extrabold text-neutral-950 uppercase">
          Unable to Load Product
        </h1>
        <p className="mt-3 text-sm text-neutral-600">{error}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 bg-neutral-950 px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 border border-neutral-300 bg-white px-6 py-3 text-xs font-semibold tracking-wider text-neutral-950 uppercase hover:border-neutral-950"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  if (!id || notFound || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
          404 — Product Not Found
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-neutral-950 uppercase">
          We couldn&apos;t find that equipment
        </h1>
        <p className="mt-3 text-sm text-neutral-600">
          The product ID you requested is invalid or no longer available in FitCart.
        </p>
        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-2 bg-neutral-950 px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const inCartQty =
    items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const remainingStock = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;
  const isMaxInCart = !isOutOfStock && remainingStock === 0;
  const safeSelectedQuantity = Math.min(quantity, Math.max(1, remainingStock));

  const handleAddToCart = () => {
    const result = addToCart(product, safeSelectedQuantity);
    if (result.message) {
      setFeedback({ type: 'error', text: result.message });
    } else if (result.ok) {
      setFeedback({
        type: 'success',
        text: `Added ${safeSelectedQuantity} × ${product.name} to your bag.`,
      });
      setQuantity(1);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Back Navigation */}
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-neutral-600 uppercase transition-colors hover:text-neutral-950"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Main Product Details Split */}
      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Image Frame */}
        <div className="aspect-square w-full overflow-hidden border border-neutral-200 bg-neutral-100">
          <img
            src={product.imageUrl}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
            }}
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Info & Controls */}
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-bold tracking-widest text-neutral-500 uppercase hover:text-neutral-950"
            >
              {product.category}
            </Link>
            <span className="text-neutral-300">/</span>
            <span className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">
              {product.brand}
            </span>
          </div>

          <h1 className="mt-3 font-display text-4xl leading-tight font-extrabold tracking-tight text-neutral-950 uppercase sm:text-5xl">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-bold text-neutral-950 tabular-nums">
            {formatCurrency(product.price)}
          </p>

          {/* Stock Indicator */}
          <div className="mt-4">
            {isOutOfStock ? (
              <span className="inline-block bg-neutral-950 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
                Out of Stock
              </span>
            ) : (
              <span className="inline-block border border-neutral-300 bg-neutral-50 px-3 py-1 text-xs font-semibold text-neutral-800">
                In Stock: {product.stock} unit{product.stock === 1 ? '' : 's'} available
                {inCartQty > 0 ? ` (${inCartQty} currently in bag)` : ''}
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-neutral-700 sm:text-base">
            {product.description}
          </p>

          {/* Quantity & Add to Cart */}
          <div className="mt-8 border-t border-neutral-200 pt-6">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wider text-neutral-600 uppercase">
                  Quantity
                </p>
                <QuantitySelector
                  quantity={safeSelectedQuantity}
                  maxStock={Math.max(1, remainingStock)}
                  disabled={isOutOfStock || isMaxInCart}
                  onChange={(next) => {
                    setFeedback(null);
                    setQuantity(Math.min(Math.max(1, next), Math.max(1, remainingStock)));
                  }}
                />
              </div>

              <div className="flex-1 pt-6 sm:min-w-[220px]">
                <button
                  type="button"
                  disabled={isOutOfStock || isMaxInCart}
                  onClick={handleAddToCart}
                  className="flex w-full items-center justify-center gap-2 bg-neutral-950 px-6 py-3 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {isOutOfStock
                    ? 'Out of Stock'
                    : isMaxInCart
                      ? 'Max Stock Already in Bag'
                      : 'Add to Cart'}
                </button>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                className={`mt-4 flex items-center justify-between border px-4 py-3 text-xs font-medium ${
                  feedback.type === 'success'
                    ? 'border-neutral-950 bg-neutral-50 text-neutral-950'
                    : 'border-red-300 bg-red-50 text-red-700'
                }`}
              >
                <span className="flex items-center gap-2">
                  {feedback.type === 'success' && <Check className="h-4 w-4" />}
                  {feedback.text}
                </span>
                {feedback.type === 'success' && (
                  <Link
                    to="/cart"
                    className="ml-4 font-bold tracking-wider uppercase underline"
                  >
                    View Bag
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Specifications */}
          {product.specifications && Object.keys(product.specifications).length > 0 && (
            <div className="mt-8 border-t border-neutral-200 pt-6">
              <h2 className="font-display text-xl font-bold tracking-tight text-neutral-950 uppercase">
                Specifications
              </h2>
              <dl className="mt-3 divide-y divide-neutral-200 border border-neutral-200 text-sm">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="flex justify-between gap-4 px-4 py-2.5">
                    <dt className="font-medium text-neutral-500">{key}</dt>
                    <dd className="text-right font-semibold text-neutral-950">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-neutral-200 pt-12">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-neutral-950 uppercase">
              Related Gear
            </h2>
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="text-xs font-bold tracking-wider text-neutral-950 uppercase hover:underline"
            >
              View Category
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
