import '@testing-library/jest-dom/vitest';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { CartProvider } from '../context/CartContext';
import { Navbar } from '../components/Navbar';
import { Home } from '../pages/Home';
import { Products } from '../pages/Products';
import { ProductDetails } from '../pages/ProductDetails';
import { Cart } from '../pages/Cart';
import { Checkout } from '../pages/Checkout';
import { OrderConfirmation } from '../pages/OrderConfirmation';

const MOCK_BACKEND_PRODUCTS = [
  {
    _id: '6762a1b4f1c2d3e4a5b60001',
    sku: 'fc-str-001',
    name: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
    slug: 'fitcart-pro-adjustable-dumbbells',
    description: 'Space-saving cast-iron adjustable dumbbell set.',
    price: 4499,
    category: 'Strength Training',
    image: 'adjustable-dumbbells.jpg',
    stock: 6,
    featured: true,
    brand: 'FitCart Pro',
    specifications: { Weight: '20 kg' },
  },
  {
    _id: '6762a1b4f1c2d3e4a5b60006',
    sku: 'fc-acc-006',
    name: 'Ventilated Padded Gym Gloves (Pair)',
    slug: 'ventilated-padded-gym-gloves',
    description: 'Breathable stretch-mesh training gloves.',
    price: 699,
    category: 'Gym Accessories',
    image: 'gym-gloves.jpg',
    stock: 25,
    featured: true,
    brand: 'FitCart',
  },
  {
    _id: '6762a1b4f1c2d3e4a5b60013',
    sku: 'fc-rec-013',
    name: '7mm Neoprene Compression Knee Sleeves (Pair)',
    slug: 'neoprene-compression-knee-sleeves',
    description: 'Contoured 7mm SBR neoprene knee sleeves.',
    price: 1799,
    category: 'Recovery and Mobility',
    image: 'knee-sleeves.svg',
    stock: 0,
    featured: false,
    brand: 'FitCart Pro',
  },
];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function createFetchMock(options?: {
  failProducts?: boolean;
  failOrderStatus?: number;
  orderHandler?: (body: Record<string, unknown>) => Response;
}) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();

    if (url.includes('/products/')) {
      const id = decodeURIComponent(url.split('/products/')[1].split('?')[0]);
      const found = MOCK_BACKEND_PRODUCTS.find((p) => p._id === id);
      if (!found) {
        return jsonResponse({ success: false, message: 'Product not found' }, 404);
      }
      return jsonResponse({ success: true, data: found });
    }

    if (url.includes('/products')) {
      if (options?.failProducts) {
        return jsonResponse({ success: false, message: 'Database unavailable' }, 503);
      }

      const queryString = url.split('?')[1] ?? '';
      const params = new URLSearchParams(queryString);
      const search = (params.get('search') ?? '').toLowerCase();
      const category = params.get('category');

      const filtered = MOCK_BACKEND_PRODUCTS.filter((p) => {
        const matchCat = !category || p.category === category;
        const matchSearch =
          !search ||
          p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search);
        return matchCat && matchSearch;
      });

      return jsonResponse({
        success: true,
        count: filtered.length,
        data: filtered,
        pagination: { total: filtered.length, page: 1, limit: 50, totalPages: 1 },
      });
    }

    if (url.endsWith('/orders') && init?.method === 'POST') {
      const body = JSON.parse(String(init.body)) as Record<string, unknown>;
      if (options?.orderHandler) {
        return options.orderHandler(body);
      }
      if (options?.failOrderStatus) {
        return jsonResponse(
          { success: false, message: 'Insufficient stock for requested item.' },
          options.failOrderStatus,
        );
      }
      return jsonResponse(
        {
          success: true,
          message: 'Order created successfully',
          data: {
            _id: '6762b2c8f1c2d3e4a5b69901',
            orderNumber: 'FC-20261218-9F4A1C2E',
            customer: { fullName: 'Aarav Sharma', city: 'Bengaluru', state: 'Karnataka' },
            items: [
              {
                productId: '6762a1b4f1c2d3e4a5b60001',
                productName: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
                unitPrice: 4499,
                quantity: 1,
                lineTotal: 4499,
              },
            ],
            subtotal: 4499,
            shippingFee: 0,
            totalAmount: 4499,
            paymentMethod: 'Mock Card',
            paymentStatus: 'Mock Paid',
            orderStatus: 'Confirmed',
          },
        },
        201,
      );
    }

    if (url.includes('/orders/')) {
      const id = decodeURIComponent(url.split('/orders/')[1].split('?')[0]);
      if (id === '6762b2c8f1c2d3e4a5b69901') {
        return jsonResponse({
          success: true,
          data: {
            _id: '6762b2c8f1c2d3e4a5b69901',
            orderNumber: 'FC-20261218-9F4A1C2E',
            customer: { fullName: 'Aarav Sharma', city: 'Bengaluru', state: 'Karnataka' },
            items: [
              {
                productId: '6762a1b4f1c2d3e4a5b60001',
                productName: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
                unitPrice: 4499,
                quantity: 1,
                lineTotal: 4499,
              },
            ],
            subtotal: 4499,
            shippingFee: 0,
            totalAmount: 4499,
            paymentMethod: 'Mock Card',
            paymentStatus: 'Mock Paid',
            orderStatus: 'Confirmed',
          },
        });
      }
      return jsonResponse({ success: false, message: 'Order not found' }, 404);
    }

    return jsonResponse({ success: false, message: 'Not found' }, 404);
  });
}

function renderWithRouter(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <CartProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
        </Routes>
      </CartProvider>
    </MemoryRouter>,
  );
}

describe('FitCart full-stack frontend integration', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    cleanup();
  });

  it('loads featured products from the API on Home and handles backend failures', async () => {
    vi.stubGlobal('fetch', createFetchMock());
    renderWithRouter(['/']);

    expect(screen.getByLabelText('Loading featured products')).toBeInTheDocument();

    await waitFor(() => {
      expect(
        screen.getByText(/FitCart Pro Adjustable Dumbbells/i),
      ).toBeInTheDocument();
    });

    cleanup();
    vi.stubGlobal('fetch', createFetchMock({ failProducts: true }));
    renderWithRouter(['/']);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Unable to Load Featured Equipment/i }),
      ).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /Retry/i })).toBeInTheDocument();
  });

  it('fetches, filters, searches, and renders empty states on /products', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', createFetchMock());
    renderWithRouter(['/products']);

    await waitFor(() => {
      expect(screen.getByTestId('product-count')).toHaveTextContent('Showing 3 products');
    });

    await user.click(screen.getByRole('button', { name: 'Gym Accessories' }));
    await waitFor(() => {
      expect(screen.getByTestId('product-count')).toHaveTextContent('Showing 1 product');
    });

    await user.type(screen.getByLabelText('Search products by name'), 'treadmill');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /No Matching Products Found/i }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Clear All Filters/i }));
    await waitFor(() => {
      expect(screen.getByTestId('product-count')).toHaveTextContent('Showing 3 products');
    });
  });

  it('loads ProductDetails from GET /api/products/:id and handles out-of-stock & 404', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', createFetchMock());
    renderWithRouter(['/products/6762a1b4f1c2d3e4a5b60001']);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /FitCart Pro Adjustable Dumbbells/i }),
      ).toBeInTheDocument();
    });

    await user.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);
    expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('1');

    cleanup();
    renderWithRouter(['/products/6762a1b4f1c2d3e4a5b60013']);
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Out of Stock/i })[0]).toBeDisabled();
    });

    cleanup();
    renderWithRouter(['/products/invalid-id']);
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /We couldn't find that equipment/i }),
      ).toBeInTheDocument();
    });
  });

  it('submits permitted fields to POST /api/orders, clears cart on success, and renders persisted confirmation', async () => {
    const user = userEvent.setup();
    let capturedOrderPayload: Record<string, unknown> | null = null;

    vi.stubGlobal(
      'fetch',
      createFetchMock({
        orderHandler: (body) => {
          capturedOrderPayload = body;
          return jsonResponse(
            {
              success: true,
              message: 'Order created successfully',
              data: {
                _id: '6762b2c8f1c2d3e4a5b69901',
                orderNumber: 'FC-20261218-9F4A1C2E',
                customer: { fullName: 'Aarav Sharma', city: 'Bengaluru', state: 'Karnataka' },
                items: [
                  {
                    productId: '6762a1b4f1c2d3e4a5b60001',
                    productName: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
                    unitPrice: 4499,
                    quantity: 1,
                    lineTotal: 4499,
                  },
                ],
                subtotal: 4499,
                shippingFee: 0,
                totalAmount: 4499,
                paymentMethod: 'Mock Card',
                paymentStatus: 'Mock Paid',
                orderStatus: 'Confirmed',
              },
            },
            201,
          );
        },
      }),
    );

    renderWithRouter(['/products']);

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Add to Cart/i })[0]).toBeEnabled();
    });
    await user.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);
    await user.click(screen.getByLabelText(/Shopping bag with 1 items/i));
    await user.click(screen.getByRole('link', { name: /Proceed to Checkout/i }));

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(screen.getByLabelText(/Delivery Address/i), '42 Indiranagar 100 Feet Road');
    await user.type(screen.getByLabelText(/City/i), 'Bengaluru');
    await user.type(screen.getByLabelText(/State/i), 'Karnataka');
    await user.type(screen.getByLabelText(/PIN Code/i), '560038');

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Order Confirmed$/i })).toBeInTheDocument();
    });

    expect(screen.getByText('FC-20261218-9F4A1C2E')).toBeInTheDocument();
    expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('0');

    // Verify client did not submit prices, subtotal, or totals
    expect(capturedOrderPayload).not.toBeNull();
    expect(capturedOrderPayload).not.toHaveProperty('subtotal');
    expect(capturedOrderPayload).not.toHaveProperty('totalAmount');
    expect(capturedOrderPayload).not.toHaveProperty('shippingFee');

    // Verify direct refresh on /order-confirmation/:orderId loads from GET /api/orders/:id
    cleanup();
    renderWithRouter(['/order-confirmation/6762b2c8f1c2d3e4a5b69901']);
    await waitFor(() => {
      expect(screen.getByText('FC-20261218-9F4A1C2E')).toBeInTheDocument();
    });
  });

  it('preserves cart and form inputs when order creation fails on the backend', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', createFetchMock({ failOrderStatus: 409 }));

    renderWithRouter(['/products']);

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: /Add to Cart/i })[0]).toBeEnabled();
    });
    await user.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);
    await user.click(screen.getByLabelText(/Shopping bag with 1 items/i));
    await user.click(screen.getByRole('link', { name: /Proceed to Checkout/i }));

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(screen.getByLabelText(/Delivery Address/i), '42 Indiranagar 100 Feet Road');
    await user.type(screen.getByLabelText(/City/i), 'Bengaluru');
    await user.type(screen.getByLabelText(/State/i), 'Karnataka');
    await user.type(screen.getByLabelText(/PIN Code/i), '560038');

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Insufficient stock/i);
    });

    // Cart and customer form values are preserved
    expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('1');
    expect(screen.getByLabelText(/Full Name/i)).toHaveValue('Aarav Sharma');
  });

  it('restores and migrates persisted cart items against live catalog on /cart', async () => {
    localStorage.setItem(
      'fitcart_cart_v1',
      JSON.stringify([
        {
          product: {
            id: 'fc-str-001',
            name: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
            slug: 'fitcart-pro-adjustable-dumbbells',
            description: 'Old cached item',
            price: 3999,
            category: 'Strength Training',
            imageUrl: '/old.jpg',
            stock: 10,
            featured: true,
            brand: 'FitCart Pro',
          },
          quantity: 8,
        },
      ]),
    );

    vi.stubGlobal('fetch', createFetchMock());
    renderWithRouter(['/cart']);

    await waitFor(() => {
      expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('6');
    });
    expect(screen.getByText(/Price for/i)).toBeInTheDocument();
    expect(screen.getByText(/Quantity for/i)).toBeInTheDocument();
  });

  it('regression: migrates legacy SKU cart IDs to MongoDB _id under React StrictMode before checkout', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'fitcart_cart_v1',
      JSON.stringify([
        {
          product: {
            id: 'fc-str-001',
            name: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
            slug: 'fitcart-pro-adjustable-dumbbells',
            description: 'Legacy Phase 2 item',
            price: 4499,
            category: 'Strength Training',
            imageUrl: '/old.jpg',
            stock: 6,
            featured: true,
            brand: 'FitCart Pro',
          },
          quantity: 1,
        },
      ]),
    );

    let capturedPayload: { items?: Array<{ productId?: string; quantity?: number }> } | null = null;
    vi.stubGlobal(
      'fetch',
      createFetchMock({
        orderHandler: (body) => {
          capturedPayload = body as { items?: Array<{ productId?: string; quantity?: number }> };
          return jsonResponse(
            {
              success: true,
              message: 'Order created successfully',
              data: {
                _id: '6762b2c8f1c2d3e4a5b69901',
                orderNumber: 'FC-20261218-9F4A1C2E',
                customer: { fullName: 'Aarav Sharma', city: 'Bengaluru', state: 'Karnataka' },
                items: [
                  {
                    productId: '6762a1b4f1c2d3e4a5b60001',
                    productName: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
                    unitPrice: 4499,
                    quantity: 1,
                    lineTotal: 4499,
                  },
                ],
                subtotal: 4499,
                shippingFee: 0,
                totalAmount: 4499,
                paymentMethod: 'Mock Card',
                paymentStatus: 'Mock Paid',
                orderStatus: 'Confirmed',
              },
            },
            201,
          );
        },
      }),
    );

    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/checkout']}>
          <CartProvider>
            <Navbar />
            <Routes>
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
            </Routes>
          </CartProvider>
        </MemoryRouter>
      </StrictMode>,
    );

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(screen.getByLabelText(/Delivery Address/i), '42 Indiranagar 100 Feet Road');
    await user.type(screen.getByLabelText(/City/i), 'Bengaluru');
    await user.type(screen.getByLabelText(/State/i), 'Karnataka');
    await user.type(screen.getByLabelText(/PIN Code/i), '560038');

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Order Confirmed$/i })).toBeInTheDocument();
    });

    expect(capturedPayload).not.toBeNull();
    expect(capturedPayload!.items![0].productId).toBe('6762a1b4f1c2d3e4a5b60001');
  });

  it('regression: reconciles legacy SKU cart IDs at checkout submit if initial mount sync failed', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      'fitcart_cart_v1',
      JSON.stringify([
        {
          product: {
            id: 'fc-str-001',
            name: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
            slug: 'fitcart-pro-adjustable-dumbbells',
            description: 'Legacy Phase 2 item',
            price: 4499,
            category: 'Strength Training',
            imageUrl: '/old.jpg',
            stock: 6,
            featured: true,
            brand: 'FitCart Pro',
          },
          quantity: 1,
        },
      ]),
    );

    let productCalls = 0;
    let capturedProductId = '';
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.includes('/products')) {
          productCalls += 1;
          if (productCalls === 1) {
            return jsonResponse({ success: false, message: 'Temporary outage' }, 503);
          }
          return jsonResponse({
            success: true,
            count: MOCK_BACKEND_PRODUCTS.length,
            data: MOCK_BACKEND_PRODUCTS,
            pagination: { total: MOCK_BACKEND_PRODUCTS.length, page: 1, limit: 50, totalPages: 1 },
          });
        }
        if (url.endsWith('/orders') && init?.method === 'POST') {
          const body = JSON.parse(String(init.body)) as {
            items: Array<{ productId: string }>;
          };
          capturedProductId = body.items[0].productId;
          return jsonResponse(
            {
              success: true,
              message: 'Order created successfully',
              data: {
                _id: '6762b2c8f1c2d3e4a5b69901',
                orderNumber: 'FC-20261218-9F4A1C2E',
                customer: { fullName: 'Aarav Sharma', city: 'Bengaluru', state: 'Karnataka' },
                items: [
                  {
                    productId: capturedProductId,
                    productName: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
                    unitPrice: 4499,
                    quantity: 1,
                    lineTotal: 4499,
                  },
                ],
                subtotal: 4499,
                shippingFee: 0,
                totalAmount: 4499,
                paymentMethod: 'Mock Card',
                paymentStatus: 'Mock Paid',
                orderStatus: 'Confirmed',
              },
            },
            201,
          );
        }
        return jsonResponse({ success: false, message: 'Not found' }, 404);
      }),
    );

    renderWithRouter(['/checkout']);

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(screen.getByLabelText(/Delivery Address/i), '42 Indiranagar 100 Feet Road');
    await user.type(screen.getByLabelText(/City/i), 'Bengaluru');
    await user.type(screen.getByLabelText(/State/i), 'Karnataka');
    await user.type(screen.getByLabelText(/PIN Code/i), '560038');

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Order Confirmed$/i })).toBeInTheDocument();
    });

    expect(capturedProductId).toBe('6762a1b4f1c2d3e4a5b60001');
  });
});
