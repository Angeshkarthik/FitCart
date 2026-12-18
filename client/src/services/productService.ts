import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type SortOption,
} from '../types/product';
import { resolveProductImage } from '../utils/productImages';
import { apiRequest, ApiError } from './api';

interface BackendProductDTO {
  _id: string;
  sku?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  stock: number;
  featured?: boolean;
  brand?: string;
  specifications?: Record<string, string>;
}

interface ProductListEnvelope {
  success: boolean;
  count: number;
  data: BackendProductDTO[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

interface ProductSingleEnvelope {
  success: boolean;
  data: BackendProductDTO;
}

export interface ProductQueryParams {
  search?: string;
  category?: 'All' | ProductCategory;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function normalizeCategory(category: string): ProductCategory {
  if ((PRODUCT_CATEGORIES as readonly string[]).includes(category)) {
    return category as ProductCategory;
  }
  return 'Gym Accessories';
}

export function mapBackendProduct(raw: BackendProductDTO): Product {
  if (!raw || typeof raw._id !== 'string' || typeof raw.name !== 'string') {
    throw new ApiError({
      message: 'Received invalid product data from the server.',
    });
  }

  return {
    id: raw._id,
    sku: raw.sku,
    name: raw.name,
    slug: raw.slug,
    description: raw.description,
    price: Number(raw.price),
    category: normalizeCategory(raw.category),
    imageUrl: resolveProductImage(raw.image),
    imageKey: raw.image,
    stock: Number.isInteger(raw.stock) ? raw.stock : Math.max(0, Math.floor(raw.stock)),
    featured: Boolean(raw.featured),
    brand: raw.brand ?? 'FitCart',
    specifications: raw.specifications,
  };
}

function mapSortParam(sort?: SortOption): string {
  switch (sort) {
    case 'price-asc':
      return 'price_asc';
    case 'price-desc':
      return 'price_desc';
    default:
      return 'featured';
  }
}

export async function getAllProducts(
  params: ProductQueryParams = {},
  signal?: AbortSignal,
): Promise<ProductListResponse> {
  const searchParams = new URLSearchParams();

  if (params.search && params.search.trim()) {
    searchParams.set('search', params.search.trim());
  }
  if (params.category && params.category !== 'All') {
    searchParams.set('category', params.category);
  }
  if (params.sort) {
    searchParams.set('sort', mapSortParam(params.sort));
  }
  if (params.page) {
    searchParams.set('page', String(params.page));
  }
  if (params.limit) {
    searchParams.set('limit', String(params.limit));
  }

  const queryString = searchParams.toString();
  const endpoint = queryString ? `/products?${queryString}` : '/products';

  const response = await apiRequest<ProductListEnvelope>(endpoint, { signal });

  if (!Array.isArray(response.data)) {
    throw new ApiError({
      message: 'Invalid product catalog structure returned by server.',
    });
  }

  const products = response.data.map(mapBackendProduct);

  return {
    products,
    total: response.pagination?.total ?? response.count ?? products.length,
    page: response.pagination?.page ?? 1,
    limit: response.pagination?.limit ?? products.length,
    totalPages: response.pagination?.totalPages ?? 1,
  };
}

export async function getProductById(
  id: string,
  signal?: AbortSignal,
): Promise<Product> {
  const response = await apiRequest<ProductSingleEnvelope>(
    `/products/${encodeURIComponent(id)}`,
    { signal },
  );
  return mapBackendProduct(response.data);
}

export async function searchProducts(
  query: string,
  signal?: AbortSignal,
): Promise<Product[]> {
  const result = await getAllProducts({ search: query }, signal);
  return result.products;
}

export async function getProductsByCategory(
  category: ProductCategory,
  signal?: AbortSignal,
): Promise<Product[]> {
  const result = await getAllProducts({ category }, signal);
  return result.products;
}
