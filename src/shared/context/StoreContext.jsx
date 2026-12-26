import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAuthToken,
  fetchUserProfile,
  getAuthToken,
  setAuthToken,
} from '../utils/api.js';
import {
  fetchSupabaseProductById,
  fetchSupabaseProducts,
  normalizeSupabaseProduct,
} from '../utils/supabaseProducts.js';
import { products as fallbackMockProducts } from '../mockData/products.js';

const StoreContext = createContext(null);

const CART_STORAGE_KEY = 'norment_cart_v1';
const WISHLIST_STORAGE_KEY = 'norment_wishlist_v1';

function readStoredList(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredList(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStoredList(CART_STORAGE_KEY));
  const [wishlist, setWishlist] = useState(() => readStoredList(WISHLIST_STORAGE_KEY));
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() => Boolean(getAuthToken()));

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [productsSource, setProductsSource] = useState('supabase');

  useEffect(() => {
    writeStoredList(CART_STORAGE_KEY, cart);
  }, [cart]);

  useEffect(() => {
    writeStoredList(WISHLIST_STORAGE_KEY, wishlist);
  }, [wishlist]);

  useEffect(() => {
    let cancelled = false;
    setProductsLoading(true);
    setProductsError('');

    fetchSupabaseProducts()
      .then(({ products: loaded, source }) => {
        if (cancelled) return;
        setProducts(loaded);
        setProductsSource(source);
      })
      .catch((err) => {
        if (cancelled) return;
        setProductsError(err?.message || 'Unable to load products from Supabase.');
        setProducts(fallbackMockProducts.map(normalizeSupabaseProduct));
        setProductsSource('fallback');
      })
      .finally(() => {
        if (!cancelled) setProductsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUserProfile = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setAuthLoading(false);
      return null;
    }
    try {
      const data = await fetchUserProfile();
      if (data?.user) {
        const nextUser = {
          ...data.user,
          name: data.user.fullName || data.user.name,
          isAuthenticated: true,
          isBackendAuth: true,
        };
        setUser(nextUser);
        return nextUser;
      }
      clearAuthToken();
      setUser(null);
      return null;
    } catch (err) {
      if (err?.status === 401) {
        clearAuthToken();
        setUser(null);
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (getAuthToken()) {
      refreshUserProfile();
    }
  }, [refreshUserProfile]);

  const getProductById = useCallback(
    async (id) => {
      const target = String(id || '').trim();
      if (!target) return null;
      const inMemory = products.find((p) => p.id === target || p.asin === target);
      if (inMemory) return inMemory;
      return fetchSupabaseProductById(target);
    },
    [products]
  );

  const categories = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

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

  const login = (userData = {}, token = '') => {
    if (token) {
      setAuthToken(token);
      setUser({
        ...userData,
        name: userData.fullName || userData.name || 'Norment Member',
        isAuthenticated: true,
        isBackendAuth: true,
      });
    } else {
      setUser({
        id: userData.id || 'user-001',
        fullName: userData.fullName || userData.name || 'Norment Member',
        email: userData.email || 'member@norment.in',
        addresses: [],
        savedCards: [],
        ...userData,
        name: userData.fullName || userData.name || 'Norment Member',
        isAuthenticated: true,
        isBackendAuth: false,
      });
    }
  };

  const logout = () => {
    clearAuthToken();
    setUser(null);
  };

  const setUserAddresses = useCallback((addresses) => {
    setUser((prev) => (prev ? { ...prev, addresses } : prev));
  }, []);

  const setUserSavedCards = useCallback((savedCards) => {
    setUser((prev) => (prev ? { ...prev, savedCards } : prev));
  }, []);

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
    products,
    productsLoading,
    productsError,
    productsSource,
    getProductById,
    categories,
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
    authLoading,
    isAuthenticated: Boolean(user?.isAuthenticated),
    isBackendAuthenticated: Boolean(user?.isBackendAuth && getAuthToken()),
    login,
    logout,
    refreshUserProfile,
    setUserAddresses,
    setUserSavedCards,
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
