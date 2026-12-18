import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { PRODUCT_CATEGORIES, type ProductCategory, type SortOption } from '../types/product';
import { ProductCard } from '../components/ProductCard';

function isValidCategory(value: string | null): value is ProductCategory {
  return value !== null && (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategoryParam = searchParams.get('category');
  const initialSearchParam = searchParams.get('search') ?? '';

  const [searchTerm, setSearchTerm] = useState(initialSearchParam);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>(
    isValidCategory(initialCategoryParam) ? initialCategoryParam : 'All',
  );
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  // Sync URL parameter changes (e.g. clicking category or header search while on /products)
  const urlCategory = searchParams.get('category');
  const urlSearch = searchParams.get('search');

  const activeCategory: 'All' | ProductCategory = isValidCategory(urlCategory)
    ? urlCategory
    : selectedCategory;
  const activeSearch = urlSearch !== null ? urlSearch : searchTerm;

  const updateFilters = (next: {
    category?: 'All' | ProductCategory;
    search?: string;
  }) => {
    const nextCategory = next.category !== undefined ? next.category : activeCategory;
    const nextSearch = next.search !== undefined ? next.search : activeSearch;

    setSelectedCategory(nextCategory);
    setSearchTerm(nextSearch);

    const params = new URLSearchParams();
    if (nextCategory !== 'All') {
      params.set('category', nextCategory);
    }
    if (nextSearch.trim()) {
      params.set('search', nextSearch);
    }
    setSearchParams(params, { replace: true });
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchTerm('');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const normalizedQuery = activeSearch.trim().toLowerCase();

    const matches = PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesSearch =
        normalizedQuery === '' ||
        product.name.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...matches].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...matches].sort((a, b) => b.price - a.price);
    }
    return matches;
  }, [activeCategory, activeSearch, sortBy]);

  const hasActiveFilters =
    activeCategory !== 'All' || activeSearch.trim() !== '' || sortBy !== 'featured';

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
            Showing {filteredProducts.length} of {PRODUCTS.length} products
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
            value={activeSearch}
            onChange={(e) => updateFilters({ search: e.target.value })}
            placeholder="Search by product name..."
            className="w-full border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-neutral-500" />
            <label htmlFor="sort-select" className="text-xs font-semibold text-neutral-700 uppercase">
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
          onClick={() => updateFilters({ category: 'All' })}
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
            onClick={() => updateFilters({ category })}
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

      {/* Product Grid or Empty State */}
      {filteredProducts.length === 0 ? (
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
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
