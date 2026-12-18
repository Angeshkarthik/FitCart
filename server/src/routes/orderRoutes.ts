import { Router } from 'express';
import { createOrder, getOrder } from '../controllers/orderController.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { createOrderSchema } from '../validators/orderValidator.js';
import { objectIdParamSchema } from '../validators/productValidator.js';

const router = Router();

router.post('/', validateRequest({ body: createOrderSchema }), createOrder);

router.get(
  '/:id',
  validateRequest({ params: objectIdParamSchema }),
  getOrder,
);

export default router;
