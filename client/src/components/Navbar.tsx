import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../types/product';
import { useCart } from '../hooks/useCart';
import { FREE_DELIVERY_THRESHOLD, STANDARD_DELIVERY_CHARGE } from '../utils/cartUtils';
import { formatCurrency } from '../utils/formatCurrency';

export function Navbar() {
  const { totals } = useCart();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs font-semibold tracking-wider uppercase transition-colors ${
      isActive ? 'text-neutral-950 underline underline-offset-8 decoration-2' : 'text-neutral-600 hover:text-neutral-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white">
      {/* Announcement Bar */}
      <div className="bg-neutral-950 px-4 py-2 text-center text-[11px] font-semibold tracking-widest text-white uppercase sm:text-xs">
        Free Delivery on Orders {formatCurrency(FREE_DELIVERY_THRESHOLD)}+ &nbsp;|&nbsp; Flat{' '}
        {formatCurrency(STANDARD_DELIVERY_CHARGE)} Delivery Below{' '}
        {formatCurrency(FREE_DELIVERY_THRESHOLD)}
      </div>

      {/* Main Navigation */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile Hamburger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="-ml-2 p-2 text-neutral-900 hover:text-neutral-600"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-neutral-950 uppercase sm:text-3xl"
        >
          <span className="inline-block h-5 w-1.5 bg-neutral-950" aria-hidden="true" />
          FITCART
        </Link>

        {/* Desktop Nav Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-8 lg:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Shop
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              aria-expanded={categoriesOpen}
              onClick={() => setCategoriesOpen((prev) => !prev)}
              className="flex items-center gap-1 text-xs font-semibold tracking-wider text-neutral-600 uppercase transition-colors hover:text-neutral-950"
            >
              Categories
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {categoriesOpen && (
              <div className="absolute left-0 top-full w-60 border border-neutral-200 bg-white py-2 shadow-sm">
                <Link
                  to="/products"
                  onClick={() => setCategoriesOpen(false)}
                  className="block px-4 py-2 text-xs font-semibold tracking-wider text-neutral-950 uppercase hover:bg-neutral-100"
                >
                  All Equipment
                </Link>
                {PRODUCT_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    to={`/products?category=${encodeURIComponent(category)}`}
                    onClick={() => setCategoriesOpen(false)}
                    className="block px-4 py-2 text-sm text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Right Actions: Search + Bag */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            aria-label="Toggle product search"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
            className="p-2 text-neutral-900 transition-colors hover:text-neutral-600"
          >
            {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          <Link
            to="/cart"
            aria-label={`Shopping bag with ${totals.itemCount} items`}
            className="relative flex items-center gap-1.5 p-2 text-neutral-950 transition-colors hover:text-neutral-600"
          >
            <ShoppingBag className="h-5 w-5" />
            <span
              data-testid="cart-count-badge"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-neutral-950 px-1.5 text-[11px] font-bold text-white tabular-nums"
            >
              {totals.itemCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-neutral-200 bg-neutral-50 px-4 py-3 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl gap-2">
            <label htmlFor="header-search" className="sr-only">
              Search fitness accessories
            </label>
            <input
              id="header-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dumbbells, gloves, yoga mats..."
              autoFocus
              className="w-full border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-neutral-950 px-5 py-2 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-neutral-200 bg-white px-4 py-4 lg:hidden"
        >
          <div className="flex flex-col space-y-3">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-semibold tracking-wider text-neutral-950 uppercase"
            >
              Home
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1.5 text-sm font-semibold tracking-wider text-neutral-950 uppercase"
            >
              Shop All
            </Link>
            <div className="border-t border-neutral-200 pt-3">
              <p className="mb-2 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
                Categories
              </p>
              <div className="flex flex-col space-y-2 pl-2">
                {PRODUCT_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    to={`/products?category=${encodeURIComponent(category)}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-1 text-sm text-neutral-700 hover:text-neutral-950"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
