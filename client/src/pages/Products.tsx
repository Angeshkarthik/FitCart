import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RefreshCw, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { getAllProducts } from '../services/productService';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type SortOption,
} from '../types/product';
import { ProductCard } from '../components/ProductCard';

function isValidCategory(value: string | null): value is ProductCategory {
  return value !== null && (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlCategory = searchParams.get('category');
  const urlSearch = searchParams.get('search') ?? '';

  const activeCategory: 'All' | ProductCategory = isValidCategory(urlCategory)
    ? urlCategory
    : 'All';

  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [reloadKey, setReloadKey] = useState(0);

  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
    setDebouncedSearch(urlSearch);
  }

  const [products, setProducts] = useState<Product[]>([]);
  const [matchingCount, setMatchingCount] = useState(0);
  const [loadedKey, setLoadedKey] = useState('');
  const [error, setError] = useState<string | null>(null);

  const currentQueryKey = `${debouncedSearch.trim()}|${activeCategory}|${sortBy}|${reloadKey}`;

  // Debounce search typing (250ms) and keep URL query parameters synced
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      const trimmed = searchInput.trim();
      const currentUrlSearch = (searchParams.get('search') ?? '').trim();
      if (trimmed !== currentUrlSearch) {
        const nextParams = new URLSearchParams(searchParams);
        if (trimmed) {
          nextParams.set('search', trimmed);
        } else {
          nextParams.delete('search');
        }
        setSearchParams(nextParams, { replace: true });
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchInput, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const requestKey = `${debouncedSearch.trim()}|${activeCategory}|${sortBy}|${reloadKey}`;

    getAllProducts(
      {
        search: debouncedSearch,
        category: activeCategory,
        sort: sortBy,
        limit: 50,
      },
      controller.signal,
    )
      .then((response) => {
        if (controller.signal.aborted) return;
        setProducts(response.products);
        setMatchingCount(response.total);
        setError(null);
        setLoadedKey(requestKey);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load products from the FitCart server.',
        );
        setLoadedKey(requestKey);
      });

    return () => controller.abort();
  }, [debouncedSearch, activeCategory, sortBy, reloadKey]);

  const isLoading = loadedKey !== currentQueryKey;

  const handleCategoryChange = (category: 'All' | ProductCategory) => {
    const nextParams = new URLSearchParams(searchParams);
    if (category === 'All') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', category);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const handleRetry = () => {
    setError(null);
    setReloadKey((prev) => prev + 1);
  };

  const hasActiveFilters =
    activeCategory !== 'All' || debouncedSearch.trim() !== '' || sortBy !== 'featured';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-neutral-200 pb-6">
        <p className="text-xs font-bold tracking-widest text-neutral-500 uppercase">
          FitCart Catalog
        </p>
        <div className="mt-1 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-5xl">
            {activeCategory === 'All' ? 'All Training Gear' : activeCategory}
          </h1>
          <p className="text-sm font-medium text-neutral-600" data-testid="product-count">
            {isLoading
              ? 'Loading products...'
              : `Showing ${matchingCount} product${matchingCount === 1 ? '' : 's'}`}
          </p>
        </div>
      </div>

      {/* Search & Sort Controls */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <label htmlFor="catalog-search" className="sr-only">
            Search products by name
          </label>
          <input
            id="catalog-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by product name..."
            className="w-full border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
            <label
              htmlFor="sort-select"
              className="text-xs font-semibold text-neutral-700 uppercase"
            >
              Sort
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold tracking-wider text-neutral-900 uppercase transition-colors hover:border-neutral-950 hover:bg-neutral-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div
        role="group"
        aria-label="Filter by product category"
        className="mt-5 flex flex-wrap gap-2"
      >
        <button
          type="button"
          onClick={() => handleCategoryChange('All')}
          className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
            activeCategory === 'All'
              ? 'bg-neutral-950 text-white'
              : 'border border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950'
          }`}
        >
          All
        </button>
        {PRODUCT_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => handleCategoryChange(category)}
            className={`px-4 py-2 text-xs font-semibold tracking-wider uppercase transition-colors ${
              activeCategory === category
                ? 'bg-neutral-950 text-white'
                : 'border border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Loading, Error, Empty, or Product Grid */}
      {isLoading ? (
        <div
          aria-label="Loading products grid"
          className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="animate-pulse border border-neutral-200 bg-white">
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
          className="mt-12 border border-red-200 bg-red-50/40 px-6 py-14 text-center"
        >
          <h2 className="font-display text-2xl font-bold text-neutral-950 uppercase">
            Unable to Load Products
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-700">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 inline-flex items-center gap-2 bg-neutral-950 px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="mt-12 border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-bold text-neutral-950 uppercase">
            No Matching Products Found
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
            No gear matched your current search or category selection. Try clearing your
            filters to explore the full FitCart catalog.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-6 bg-neutral-950 px-6 py-3 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
