import { Link } from 'react-router-dom';
import { PRODUCT_CATEGORIES } from '../types/product';

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-neutral-950 text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              to="/"
              className="font-display text-2xl font-extrabold tracking-tight text-white uppercase"
            >
              FITCART
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">
              Performance-built gym and fitness accessories engineered for home setups, daily
              lifting, and active recovery.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-widest text-white uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition-colors hover:text-white">
                  Shop All Gear
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition-colors hover:text-white">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="transition-colors hover:text-white">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-widest text-white uppercase">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PRODUCT_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    to={`/products?category=${encodeURIComponent(category)}`}
                    className="transition-colors hover:text-white"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Info */}
          <div>
            <h3 className="font-display text-sm font-bold tracking-widest text-white uppercase">
              Customer Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
              <li>Email: support@fitcart.demo</li>
              <li>Hours: Mon–Sat, 9:00 AM – 6:00 PM IST</li>
              <li>Delivery: Free above ₹1,999 (₹99 standard)</li>
              <li className="pt-1 text-xs text-neutral-500">
                Phase 2 Frontend Demo — Mock checkout &amp; local data only.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-neutral-800 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} FitCart. All rights reserved.</p>
          <p>Built for FitCart Academic E-Commerce MVP (Phase 2)</p>
        </div>
      </div>
    </footer>
  );
}
