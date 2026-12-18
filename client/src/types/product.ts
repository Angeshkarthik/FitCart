export const PRODUCT_CATEGORIES = [
  'Strength Training',
  'Gym Accessories',
  'Recovery and Mobility',
  'Yoga and Fitness',
  'Bags and Hydration',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: ProductCategory;
  imageUrl: string;
  stock: number;
  featured: boolean;
  brand: string;
  specifications?: Record<string, string>;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc';
