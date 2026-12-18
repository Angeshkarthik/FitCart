import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RefreshCw, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import {
  CATEGORY_META,
  HERO_BANNER_IMAGE,
  PROMO_BANNER_IMAGE,
} from '../utils/productImages';
import { getAllProducts } from '../services/productService';
import type { Product } from '../types/product';
import { CategoryCard } from '../components/CategoryCard';
import { ProductCard } from '../components/ProductCard';
import { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_CHARGE } from '../utils/cartUtils';
import { formatCurrency } from '../utils/formatCurrency';

export function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedKey, setLoadedKey] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getAllProducts({ limit: 50 }, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setProducts(response.products);
        setTotalCount(response.total);
        setError(null);
        setLoadedKey(reloadKey);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load featured products from the server.',
        );
        setLoadedKey(reloadKey);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const isLoading = loadedKey !== reloadKey;
  const featuredProducts = products.filter((product) => product.featured);

  const handleRetry = () => {
    setError(null);
    setReloadKey((prev) => prev + 1);
  };

  return (
    <div>
      {/* A. Hero Section */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[640px]">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Athlete training with a barbell in a modern gym"
            className="absolute inset-0 h-full w-full object-cover object-center lg:object-right"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/80 to-neutral-950/20"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex min-h-[520px] max-w-7xl items-center px-4 py-16 sm:min-h-[580px] sm:px-6 lg:min-h-[640px] lg:px-8">
            <div className="max-w-xl">
              <p className="text-xs font-bold tracking-[0.2em] text-neutral-300 uppercase">
                FitCart Performance Equipment
              </p>
              <h1 className="mt-3 font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-white uppercase sm:text-6xl lg:text-7xl">
                BUILT FOR THE GRIND.
              </h1>
              <p className="mt-5 text-base leading-relaxed text-neutral-300 sm:text-lg">
                Purpose-built dumbbells, lifting belts, resistance bands, recovery tools, and
                everyday gym essentials designed to outlast every set.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 bg-white px-7 py-3.5 text-xs font-bold tracking-widest text-neutral-950 uppercase transition-colors hover:bg-neutral-200"
                >
                  Shop Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/products?category=Strength%20Training"
                  className="inline-flex items-center border border-white/40 px-7 py-3.5 text-xs font-bold tracking-widest text-white uppercase transition-colors hover:border-white hover:bg-white/10"
                >
                  Strength Gear
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
              Equipment Categories
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-neutral-950 uppercase hover:underline"
          >
            View All Gear
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORY_META.map((category) => (
            <CategoryCard key={category.name} category={category} />
          ))}
        </div>
      </section>

      {/* C. Featured Products */}
      <section className="border-t border-neutral-200 bg-neutral-50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
                Top Picks
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-4xl">
                Featured Equipment
              </h2>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-neutral-950 uppercase hover:underline"
            >
              {totalCount !== null ? `Browse All ${totalCount} Products` : 'Browse All Products'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div
              aria-label="Loading featured products"
              className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
            >
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse border border-neutral-200 bg-white"
                >
                  <div className="aspect-square w-full bg-neutral-200" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 bg-neutral-200" />
                    <div className="h-4 w-5/6 bg-neutral-200" />
                    <div className="h-9 w-full bg-neutral-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div
              role="alert"
              className="mt-8 border border-red-200 bg-white px-6 py-10 text-center"
            >
              <h3 className="font-display text-2xl font-bold text-neutral-950 uppercase">
                Unable to Load Featured Equipment
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="mt-5 inline-flex items-center gap-2 bg-neutral-950 px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : featuredProducts.length === 0 ? (
            <div className="mt-8 border border-neutral-200 bg-white px-6 py-10 text-center text-sm text-neutral-600">
              No featured products are currently available.
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* D. Promotional Banner */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div className="relative min-h-[380px] sm:min-h-[420px]">
          <img
            src={PROMO_BANNER_IMAGE}
            alt="Cast iron kettlebells and gym chalk on a dark training floor"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-neutral-950 via-neutral-950/85 to-neutral-950/35"
            aria-hidden="true"
          />

          <div className="relative mx-auto flex min-h-[380px] max-w-7xl items-center px-4 py-14 sm:min-h-[420px] sm:px-6 lg:px-8">
            <div className="max-w-lg">
              <p className="text-xs font-bold tracking-[0.2em] text-neutral-300 uppercase">
                Home &amp; Studio Essentials
              </p>
              <h2 className="mt-2 font-display text-4xl leading-none font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                TRAIN WITHOUT COMPROMISE.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
                Upgrade your lifting sessions with heavy-duty powerlifting belts, knurled
                dumbbells, and recovery gear built for daily reps.
              </p>
              <Link
                to="/products?category=Gym%20Accessories"
                className="mt-7 inline-flex items-center gap-2 bg-white px-7 py-3.5 text-xs font-bold tracking-widest text-neutral-950 uppercase transition-colors hover:bg-neutral-200"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* E. Customer Benefits */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border border-neutral-200 bg-white p-6">
            <ShieldCheck className="h-7 w-7 text-neutral-950" />
            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-neutral-950 uppercase">
              Quality Gym Equipment
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Durable cast iron, stitched leather, and high-density recovery materials selected
              for consistent training performance.
            </p>
          </div>

          <div className="border border-neutral-200 bg-white p-6">
            <Truck className="h-7 w-7 text-neutral-950" />
            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-neutral-950 uppercase">
              Clear Delivery Pricing
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Free standard delivery on all orders of {formatCurrency(FREE_DELIVERY_THRESHOLD)}{' '}
              and above, or a flat {formatCurrency(STANDARD_DELIVERY_CHARGE)} delivery charge
              below that threshold.
            </p>
          </div>

          <div className="border border-neutral-200 bg-white p-6">
            <ShoppingBag className="h-7 w-7 text-neutral-950" />
            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-neutral-950 uppercase">
              Simple Cart &amp; Checkout
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Stock-aware cart controls, instant total calculations, and a validated guest
              checkout experience with no account required.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
