import React, { createContext, useContext, useMemo, useState } from 'react';

const StoreContext = createContext(null);

const DEFAULT_MOCK_USER = {
  id: 'user-001',
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  isAuthenticated: true,
};

export function StoreProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(DEFAULT_MOCK_USER);

  const addToCart = (product, quantity = 1, selectedVariants = {}) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          JSON.stringify(item.selectedVariants) === JSON.stringify(selectedVariants)
      );

      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prev, { product, quantity, selectedVariants }];
    });
  };

  const removeFromCart = (productId, selectedVariants = {}) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            JSON.stringify(item.selectedVariants) === JSON.stringify(selectedVariants)
          )
      )
    );
  };

  const updateCartQuantity = (productId, quantity, selectedVariants = {}) => {
    if (quantity <= 0) {
      removeFromCart(productId, selectedVariants);
      return;
    }

    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId &&
        JSON.stringify(item.selectedVariants) === JSON.stringify(selectedVariants)
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isInWishlist = (productId) => wishlist.some((item) => item.id === productId);

  const login = (userData = {}) => {
    setUser({
      ...DEFAULT_MOCK_USER,
      ...userData,
      isAuthenticated: true,
    });
  };

  const logout = () => {
    setUser(null);
  };

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((total, item) => {
        const unitPrice = item.product.discountPrice ?? item.product.price;
        return total + unitPrice * item.quantity;
      }, 0),
    [cart]
  );

  const value = {
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    wishlist,
    toggleWishlist,
    isInWishlist,
    searchQuery,
    setSearchQuery,
    user,
    isAuthenticated: Boolean(user?.isAuthenticated),
    login,
    logout,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
