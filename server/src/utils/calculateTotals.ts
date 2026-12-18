export const FREE_DELIVERY_THRESHOLD_RUPEES = 1999;
export const STANDARD_DELIVERY_CHARGE_RUPEES = 99;

export const FREE_DELIVERY_THRESHOLD_PAISE = FREE_DELIVERY_THRESHOLD_RUPEES * 100;
export const STANDARD_DELIVERY_CHARGE_PAISE = STANDARD_DELIVERY_CHARGE_RUPEES * 100;

export interface PricedLineInput {
  unitPriceRupees: number;
  quantity: number;
}

export interface CalculatedLineResult {
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  lineTotalPaise: number;
}

export interface CalculatedOrderTotals {
  lines: CalculatedLineResult[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  subtotalPaise: number;
  shippingFeePaise: number;
  totalAmountPaise: number;
}

/**
 * Converts rupees to integer paise to prevent IEEE-754 floating-point drift.
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Converts integer paise back to rupee currency units.
 */
export function paiseToRupees(paise: number): number {
  return Number((paise / 100).toFixed(2));
}

/**
 * Computes line totals, subtotal, delivery charges, and final order total
 * using safe integer arithmetic in paise.
 */
export function calculateTotals(items: PricedLineInput[]): CalculatedOrderTotals {
  let subtotalPaise = 0;

  const lines: CalculatedLineResult[] = items.map((item) => {
    const unitPricePaise = rupeesToPaise(item.unitPriceRupees);
    const lineTotalPaise = unitPricePaise * item.quantity;
    subtotalPaise += lineTotalPaise;

    return {
      unitPrice: paiseToRupees(unitPricePaise),
      quantity: item.quantity,
      lineTotal: paiseToRupees(lineTotalPaise),
      lineTotalPaise,
    };
  });

  const shippingFeePaise =
    subtotalPaise === 0
      ? 0
      : subtotalPaise >= FREE_DELIVERY_THRESHOLD_PAISE
        ? 0
        : STANDARD_DELIVERY_CHARGE_PAISE;

  const totalAmountPaise = subtotalPaise + shippingFeePaise;

  return {
    lines,
    subtotal: paiseToRupees(subtotalPaise),
    shippingFee: paiseToRupees(shippingFeePaise),
    totalAmount: paiseToRupees(totalAmountPaise),
    subtotalPaise,
    shippingFeePaise,
    totalAmountPaise,
  };
}
