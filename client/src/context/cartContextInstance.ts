import { createContext } from 'react';
import type { CartItem, CartTotals } from '../types/cart';
import type { Product } from '../types/product';

export interface CartActionFeedback {
  ok: boolean;
  message?: string;
}

export interface CartContextValue {
  items: CartItem[];
  totals: CartTotals;
  syncNotices: string[];
  isSyncing: boolean;
  addToCart: (product: Product, quantity?: number) => CartActionFeedback;
  updateQuantity: (productId: string, quantity: number) => CartActionFeedback;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  clearSyncNotices: () => void;
  syncCartWithCatalog: () => Promise<{ items: CartItem[]; synced: boolean }>;
}

export const CartContext = createContext<CartContextValue | undefined>(undefined);
