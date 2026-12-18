import type { SortOrder } from 'mongoose';
import { Product, type ProductDocument } from '../models/Product.js';
import { AppError } from '../utils/AppError.js';
import type { ProductListQuery } from '../validators/productValidator.js';

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export interface ProductListResult {
  products: ProductDocument[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function listProducts(query: ProductListQuery): Promise<ProductListResult> {
  const filter: Record<string, unknown> = { isActive: true };

  if (query.category && query.category !== 'All') {
    filter.category = query.category;
  }

  if (query.search && query.search.trim().length > 0) {
    const safePattern = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: safePattern }, { description: safePattern }];
  }

  let sortOption: Record<string, SortOrder>;
  switch (query.sort) {
    case 'price_asc':
      sortOption = { price: 1, _id: 1 };
      break;
    case 'price_desc':
      sortOption = { price: -1, _id: 1 };
      break;
    case 'newest':
      sortOption = { createdAt: -1, _id: 1 };
      break;
    default:
      sortOption = { featured: -1, createdAt: 1, _id: 1 };
      break;
  }

  const skip = (query.page - 1) * query.limit;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(query.limit),
    Product.countDocuments(filter),
  ]);

  const totalPages = total === 0 ? 1 : Math.ceil(total / query.limit);

  return {
    products,
    total,
    page: query.page,
    limit: query.limit,
    totalPages,
  };
}

export async function getProductById(id: string): Promise<ProductDocument> {
  const product = await Product.findOne({ _id: id, isActive: true });
  if (!product) {
    throw new AppError(404, 'Product not found');
  }
  return product;
}
