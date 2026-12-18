import type { NextFunction, Request, Response } from 'express';
import * as orderService from '../services/orderService.js';
import type { CreateOrderInput } from '../validators/orderValidator.js';

export async function createOrder(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const payload = req.body as CreateOrderInput;
    const order = await orderService.createMockOrder(payload);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (err) {
    next(err);
  }
}

export async function getOrder(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const order = await orderService.getOrderById(String(req.params.id));
    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
}
