import mongoose, { Schema, type Document, type Model } from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Strength Training',
  'Gym Accessories',
  'Recovery and Mobility',
  'Yoga and Fitness',
  'Bags and Hydration',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface IProduct {
  sku: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: ProductCategory;
  image: string;
  stock: number;
  featured: boolean;
  brand: string;
  specifications: Record<string, string>;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProductDocument extends IProduct, Document {}

const productSchema = new Schema<ProductDocument>(
  {
    sku: {
      type: String,
      required: [true, 'Product SKU is required'],
      unique: true,
      trim: true,
      maxlength: [40, 'SKU cannot exceed 40 characters'],
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [120, 'Product name cannot exceed 120 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [140, 'Slug cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: PRODUCT_CATEGORIES,
        message: 'Invalid product category',
      },
    },
    image: {
      type: String,
      required: [true, 'Product image identifier is required'],
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'Product stock is required'],
      min: [0, 'Stock cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Stock must be a non-negative integer',
      },
    },
    featured: {
      type: Boolean,
      default: false,
    },
    brand: {
      type: String,
      trim: true,
      default: 'FitCart',
      maxlength: [60, 'Brand cannot exceed 60 characters'],
    },
    specifications: {
      type: Map,
      of: String,
      default: {},
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

productSchema.index({ category: 1, isActive: 1 });
productSchema.index({ name: 'text', description: 'text' });

export const Product: Model<ProductDocument> =
  mongoose.models.Product ||
  mongoose.model<ProductDocument>('Product', productSchema);
