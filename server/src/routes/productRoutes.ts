import { Router } from 'express';
import { getProduct, getProducts } from '../controllers/productController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  objectIdParamSchema,
  productListQuerySchema,
} from '../validators/productValidator.js';

const router = Router();

router.get(
  '/',
  validateRequest({ query: productListQuerySchema }),
  getProducts,
);

router.get(
  '/:id',
  validateRequest({ params: objectIdParamSchema }),
  getProduct,
);

export default router;
