import type { NextFunction, Request, Response } from 'express';
import * as productService from '../services/productService.js';
import type { ProductListQuery } from '../validators/productValidator.js';

export async function getProducts(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const query = res.locals.validatedQuery as ProductListQuery;
    const result = await productService.listProducts(query);

    res.status(200).json({
      success: true,
      count: result.total,
      data: result.products,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getProduct(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const product = await productService.getProductById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
}
