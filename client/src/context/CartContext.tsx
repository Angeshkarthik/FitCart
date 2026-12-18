import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { getAllProducts } from '../services/productService';
import type { CartItem } from '../types/cart';
import type { Product } from '../types/product';
import {
  addCartItem,
  calculateCartTotals,
  readRawStoredCart,
  reconcileCartWithCatalog,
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
    return readRawStoredCart(raw);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readInitialCart);
  const [syncNotices, setSyncNotices] = useState<string[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const hasAttemptedInitialSync = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode failures
    }
  }, [items]);

  const applyCatalogSync = useCallback((catalog: Product[]) => {
    setItems((prev) => {
      if (prev.length === 0) return prev;
      const result = reconcileCartWithCatalog(prev, catalog);
      if (result.notices.length > 0) {
        setSyncNotices(result.notices);
      }
      return result.items;
    });
  }, []);

  const syncCartWithCatalog = useCallback(async () => {
    setIsSyncing(true);
    try {
      const response = await getAllProducts({ limit: 50 });
      applyCatalogSync(response.products);
    } catch {
      // Preserve cart contents safely during temporary backend outages
    } finally {
      setIsSyncing(false);
    }
  }, [applyCatalogSync]);

  useEffect(() => {
    if (hasAttemptedInitialSync.current || items.length === 0) return;
    hasAttemptedInitialSync.current = true;
    const controller = new AbortController();

    getAllProducts({ limit: 50 }, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          applyCatalogSync(response.products);
        }
      })
      .catch(() => {
        // Preserve stored cart items on temporary backend failures
      });

    return () => controller.abort();
  }, [items.length, applyCatalogSync]);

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
    setSyncNotices([]);
  }, []);

  const clearSyncNotices = useCallback(() => {
    setSyncNotices([]);
  }, []);

  const totals = useMemo(() => calculateCartTotals(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totals,
      syncNotices,
      isSyncing,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      clearSyncNotices,
      syncCartWithCatalog,
    }),
    [
      items,
      totals,
      syncNotices,
      isSyncing,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      clearSyncNotices,
      syncCartWithCatalog,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
