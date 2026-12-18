import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { CategoryMeta } from '../utils/productImages';
import { PRODUCT_FALLBACK_IMAGE } from '../utils/productImages';

interface CategoryCardProps {
  category: CategoryMeta;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.name)}`}
      className="group relative flex flex-col overflow-hidden border border-neutral-200 bg-neutral-100 transition-colors hover:border-neutral-950"
    >
      <div className="aspect-square w-full overflow-hidden bg-neutral-100">
        <img
          src={category.imageUrl}
          alt={category.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = PRODUCT_FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex items-center justify-between gap-2 bg-white px-4 py-3.5">
        <div>
          <h3 className="font-display text-lg font-bold tracking-tight text-neutral-950 uppercase">
            {category.name}
          </h3>
          <p className="text-xs text-neutral-500">{category.tagline}</p>
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-950" />
      </div>
    </Link>
  );
}
