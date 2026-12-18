import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PRODUCTS } from '../data/products';
import type { CartItem } from '../types/cart';
import type { Product } from '../types/product';
import {
  addCartItem,
  calculateCartTotals,
  parseStoredCart,
  removeCartItem,
  updateCartItemQuantity,
} from '../utils/cartUtils';
import {
  CartContext,
  type CartActionFeedback,
  type CartContextValue,
} from './cartContextInstance';

const CART_STORAGE_KEY = 'fitcart_cart_v1';

function readInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return parseStoredCart(raw, PRODUCTS);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode failures
    }
  }, [items]);

  const addToCart = useCallback(
    (product: Product, quantity = 1): CartActionFeedback => {
      let feedback: CartActionFeedback = { ok: true };
      setItems((prev) => {
        const result = addCartItem(prev, product, quantity);
        if (result.error) {
          feedback = { ok: result.items !== prev, message: result.error };
        }
        return result.items;
      });
      return feedback;
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number): CartActionFeedback => {
      let feedback: CartActionFeedback = { ok: true };
      setItems((prev) => {
        const result = updateCartItemQuantity(prev, productId, quantity);
        if (result.error) {
          feedback = { ok: false, message: result.error };
        }
        return result.items;
      });
      return feedback;
    },
    [],
  );

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => removeCartItem(prev, productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totals,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, totals, addToCart, updateQuantity, removeFromCart, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
