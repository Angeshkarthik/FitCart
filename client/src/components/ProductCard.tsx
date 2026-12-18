import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/product';
import { PRODUCT_FALLBACK_IMAGE } from '../utils/productImages';
import { useCart } from '../hooks/useCart';
import { formatCurrency } from '../utils/formatCurrency';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { items, addToCart } = useCart();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  const inCartQty =
    items.find((item) => item.product.id === product.id)?.quantity ?? 0;
  const isOutOfStock = product.stock <= 0;
  const isMaxInCart = !isOutOfStock && inCartQty >= product.stock;

  const handleAdd = () => {
    const result = addToCart(product, 1);
    if (result.message) {
      setFeedback(result.message);
      setTimeout(() => setFeedback(null), 2500);
    } else if (result.ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    }
  };

  return (
    <article className="group flex flex-col border border-neutral-200 bg-white transition-colors hover:border-neutral-400">
      <Link
        to={`/products/${product.id}`}
        className="relative aspect-square w-full overflow-hidden bg-neutral-100"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
        {isOutOfStock && (
          <span className="absolute left-3 top-3 bg-neutral-950 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
            Out of Stock
          </span>
        )}
        {!isOutOfStock && product.stock <= 6 && (
          <span className="absolute left-3 top-3 bg-white/95 px-2.5 py-1 text-[10px] font-bold tracking-wider text-neutral-950 uppercase">
            Low Stock ({product.stock})
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-neutral-500 uppercase">
            {product.category}
          </p>
          <Link to={`/products/${product.id}`} className="mt-1 block">
            <h3 className="line-clamp-2 text-sm font-semibold text-neutral-950 transition-colors group-hover:text-neutral-600 sm:text-base">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-base font-bold text-neutral-950 tabular-nums">
              {formatCurrency(product.price)}
            </span>
            {inCartQty > 0 && (
              <span className="text-xs font-medium text-neutral-500">
                {inCartQty} in bag
              </span>
            )}
          </div>

          {feedback && (
            <p className="mt-2 text-xs font-medium text-red-600" role="status">
              {feedback}
            </p>
          )}

          <button
            type="button"
            disabled={isOutOfStock || isMaxInCart}
            onClick={handleAdd}
            className="mt-3 flex w-full items-center justify-center gap-2 bg-neutral-950 px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
          >
            {isOutOfStock ? (
              'Out of Stock'
            ) : isMaxInCart ? (
              'Max Stock in Bag'
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
