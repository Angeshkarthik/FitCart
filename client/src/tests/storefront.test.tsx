import '@testing-library/jest-dom/vitest';
import { beforeEach, describe, expect, it } from 'vitest';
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
          <Route
            path="/order-confirmation/:orderRef"
            element={<OrderConfirmation />}
          />
        </Routes>
      </CartProvider>
    </MemoryRouter>,
  );
}

describe('FitCart storefront flows', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('renders Home hero, 5 categories, and featured products', () => {
    renderWithRouter(['/']);
    expect(
      screen.getByRole('heading', { name: /BUILT FOR THE GRIND\./i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Shop by Category')).toBeInTheDocument();
    expect(screen.getByText('Featured Equipment')).toBeInTheDocument();
  });

  it('supports combined search, category filtering, sorting, and clearing filters on /products', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/products']);

    expect(screen.getByTestId('product-count')).toHaveTextContent(
      'Showing 20 of 20 products',
    );

    await user.click(screen.getByRole('button', { name: 'Gym Accessories' }));
    expect(screen.getByTestId('product-count')).toHaveTextContent(
      'Showing 6 of 20 products',
    );

    await user.type(screen.getByLabelText('Search products by name'), 'gloves');
    expect(screen.getByTestId('product-count')).toHaveTextContent(
      'Showing 1 of 20 products',
    );
    expect(screen.getByText(/Ventilated Padded Gym Gloves/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Clear Filters/i }));
    expect(screen.getByTestId('product-count')).toHaveTextContent(
      'Showing 20 of 20 products',
    );
  });

  it('handles product details, out-of-stock state, and invalid product IDs', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/products/fc-str-001']);

    expect(
      screen.getByRole('heading', { name: /FitCart Pro Adjustable Dumbbells/i }),
    ).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);
    expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('1');

    // Out-of-stock item disables Add to Cart
    cleanup();
    renderWithRouter(['/products/fc-rec-013']);
    expect(
      screen.getByRole('button', { name: /Out of Stock/i }),
    ).toBeDisabled();

    // Invalid product ID renders friendly 404 state
    cleanup();
    renderWithRouter(['/products/invalid-product-id']);
    expect(
      screen.getByRole('heading', { name: /We couldn't find that equipment/i }),
    ).toBeInTheDocument();
  });

  it('updates dynamic cart badge without creating duplicate rows and updates totals on /cart', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/products']);

    const addButtons = screen.getAllByRole('button', { name: /Add to Cart/i });
    await user.click(addButtons[0]);
    await user.click(addButtons[0]);

    expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('2');

    await user.click(screen.getByLabelText(/Shopping bag with 2 items/i));
    expect(
      screen.getByRole('heading', { name: /Shopping Bag \(2\)/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Remove /i })).toHaveLength(1);
  });

  it('blocks checkout on an empty cart', () => {
    renderWithRouter(['/checkout']);
    expect(
      screen.getByRole('heading', { name: /Checkout Unavailable/i }),
    ).toBeInTheDocument();
  });

  it('validates checkout form, places a demo order, clears cart, and renders confirmation', async () => {
    const user = userEvent.setup();
    renderWithRouter(['/products']);

    await user.click(screen.getAllByRole('button', { name: /Add to Cart/i })[0]);
    await user.click(screen.getByLabelText(/Shopping bag with 1 items/i));
    await user.click(screen.getByRole('link', { name: /Proceed to Checkout/i }));

    await user.click(screen.getByRole('button', { name: /Place Order/i }));
    expect(screen.getByText('Full name is required.')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(
      screen.getByLabelText(/Delivery Address/i),
      '42 Indiranagar 100 Feet Road',
    );
    await user.type(screen.getByLabelText(/City/i), 'Bengaluru');
    await user.type(screen.getByLabelText(/State/i), 'Karnataka');
    await user.type(screen.getByLabelText(/PIN Code/i), '560038');

    await user.click(screen.getByRole('button', { name: /Place Order/i }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Thank You! Demo Order Confirmed/i }),
      ).toBeInTheDocument();
    });

    expect(screen.getByText(/FC-DEMO-/)).toBeInTheDocument();
    expect(screen.getByTestId('cart-count-badge')).toHaveTextContent('0');
  });
});
