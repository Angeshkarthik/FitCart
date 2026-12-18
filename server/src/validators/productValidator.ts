import mongoose from 'mongoose';
import { z } from 'zod';
import { PRODUCT_CATEGORIES } from '../models/Product.js';

export const productListQuerySchema = z
  .object({
    search: z.string().trim().max(100, 'Search query too long').optional(),
    category: z
      .enum(['All', ...PRODUCT_CATEGORIES], {
        error: 'Invalid product category filter',
      })
      .optional(),
    sort: z
      .enum(['featured', 'price_asc', 'price_desc', 'newest'], {
        error: 'Invalid sort option',
      })
      .optional()
      .default('featured'),
    page: z.coerce.number().int().min(1).max(1000).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(20),
  })
  .strict();

export const objectIdParamSchema = z
  .object({
    id: z
      .string()
      .trim()
      .refine((val) => mongoose.Types.ObjectId.isValid(val), {
        message: 'Invalid resource identifier format',
      }),
  })
  .strict();

export type ProductListQuery = z.infer<typeof productListQuerySchema>;
