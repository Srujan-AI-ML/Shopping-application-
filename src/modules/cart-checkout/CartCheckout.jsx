import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../shared/context/StoreContext.jsx';
import { AppHeader } from './components/AppHeader.jsx';
import { CheckoutPage } from './components/CheckoutPage.jsx';
import { MiniCartDrawer } from './components/MiniCartDrawer.jsx';
import { OrderConfirmation } from './components/OrderConfirmation.jsx';
import { ShoppingCartPage } from './components/ShoppingCartPage.jsx';
import {
  cloneInitialAddresses,
  cloneInitialCart,
  getDeliveryEstimateText,
  INITIAL_SAVED_ITEMS,
} from './data/mockData.js';
import {
  calculateOrderTotals,
  generateOrderId,
  getItemCount,
  getSelectedItems,
  resolvePromoCode,
} from './utils/pricing.js';
import { readStorage, STORAGE_KEYS, writeStorage } from './utils/storage.js';
import { maskCardNumber } from './utils/validation.js';

function loadInitialCart() {
  const stored = readStorage(STORAGE_KEYS.CART, null);
  return Array.isArray(stored) ? stored : cloneInitialCart();
}

function loadInitialSaved() {
  const stored = readStorage(STORAGE_KEYS.SAVED, null);
  return Array.isArray(stored) ? stored : INITIAL_SAVED_ITEMS;
}

function loadInitialAddresses() {
  const stored = readStorage(STORAGE_KEYS.ADDRESSES, null);
  return Array.isArray(stored) && stored.length > 0
    ? stored
    : cloneInitialAddresses();
}

function mapExternalStoreItem(entry) {
  const product = entry.product || {};
  return {
    id: product.id,
    title: product.title || 'Product',
    brand: product.brand || '',
    seller: `${product.brand || 'ShopSphere'} Store`,
    price: product.discountPrice ?? product.price ?? 0,
    originalPrice: product.price ?? 0,
    image: product.images?.[0] || '',
    fallbackIcon: 'default',
    stockStatus:
      typeof product.stock === 'number' && product.stock <= 10
        ? `Only ${product.stock} left in stock - order soon.`
        : 'In Stock',
    stockCount: product.stock ?? 20,
    isPrime: true,
    deliveryEstimate: 'FREE delivery in 2 days',
    selectedVariants: entry.selectedVariants || {},
    quantity: Math.min(10, Math.max(1, entry.quantity || 1)),
    selected: true,
    isGift: false,
  };
}

export function CartCheckout() {
  const store = useStore();
  const rootRef = useRef(null);
  const lastStoreIdsRef = useRef(new Set());

  const [cartItems, setCartItems] = useState(loadInitialCart);
  const [savedItems, setSavedItems] = useState(loadInitialSaved);
  const [addresses, setAddresses] = useState(loadInitialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.SELECTED_ADDRESS_ID, null);
    if (stored) return stored;
    const init = loadInitialAddresses();
    return init[0]?.id || 'addr-1';
  });
  const [orderContainsGift, setOrderContainsGift] = useState(() =>
    Boolean(readStorage(STORAGE_KEYS.ORDER_GIFT, false))
  );

  // View & UI state
  const [view, setView] = useState('cart'); // 'cart' | 'checkout' | 'confirmation'
  const [miniCartOpen, setMiniCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Checkout wizard state
  const [activeStep, setActiveStep] = useState(1);
  const [addressConfirmed, setAddressConfirmed] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: store.user?.name || '',
    expiry: '',
    cvv: '',
  });
  const [upiId, setUpiId] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [deliveryOptionId, setDeliveryOptionId] = useState('standard');
  const [placedOrder, setPlacedOrder] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return undefined;
    const timer = window.setTimeout(() => setToastMessage(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Persist to localStorage
  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, cartItems);
  }, [cartItems]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SAVED, savedItems);
  }, [savedItems]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SELECTED_ADDRESS_ID, selectedAddressId);
  }, [selectedAddressId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDER_GIFT, orderContainsGift);
  }, [orderContainsGift]);

  // Sync any newly added items from shared StoreContext
  useEffect(() => {
    if (!Array.isArray(store.cart) || store.cart.length === 0) return;
    const newEntries = store.cart.filter(
      (entry) =>
        entry?.product?.id && !lastStoreIdsRef.current.has(entry.product.id)
    );
    if (newEntries.length === 0) return;

    newEntries.forEach((entry) => lastStoreIdsRef.current.add(entry.product.id));
    setCartItems((prev) => {
      const next = [...prev];
      newEntries.forEach((entry) => {
        const mapped = mapExternalStoreItem(entry);
        const idx = next.findIndex((i) => i.id === mapped.id);
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            quantity: Math.min(10, next[idx].quantity + mapped.quantity),
            selected: true,
          };
        } else {
          next.unshift(mapped);
        }
      });
      return next;
    });
  }, [store.cart]);

  const scrollModuleTop = useCallback(() => {
    if (rootRef.current && typeof rootRef.current.scrollIntoView === 'function') {
      rootRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const selectedItems = useMemo(() => getSelectedItems(cartItems), [cartItems]);
  const selectedItemCount = useMemo(
    () => getItemCount(selectedItems),
    [selectedItems]
  );

  const selectedAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0],
    [addresses, selectedAddressId]
  );

  const syncStoreRemove = useCallback(
    (itemId, variants = {}) => {
      if (store.cart.some((entry) => entry?.product?.id === itemId)) {
        store.removeFromCart(itemId, variants);
        lastStoreIdsRef.current.delete(itemId);
      }
    },
    [store]
  );

  const syncStoreQuantity = useCallback(
    (itemId, quantity, variants = {}) => {
      if (store.cart.some((entry) => entry?.product?.id === itemId)) {
        store.updateCartQuantity(itemId, quantity, variants);
      }
    },
    [store]
  );

  // Cart item handlers
  const handleToggleSelect = (itemId) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, selected: item.selected === false } : item
      )
    );
  };

  const handleToggleSelectAll = (shouldSelectAll) => {
    setCartItems((prev) =>
      prev.map((item) => ({ ...item, selected: shouldSelectAll }))
    );
  };

  const handleUpdateQuantity = (itemId, quantity) => {
    const safeQty = Math.min(10, Math.max(1, Number(quantity) || 1));
    setCartItems((prev) => {
      const target = prev.find((item) => item.id === itemId);
      if (target) syncStoreQuantity(itemId, safeQty, target.selectedVariants);
      return prev.map((item) =>
        item.id === itemId ? { ...item, quantity: safeQty } : item
      );
    });
  };

  const handleRemoveItem = (itemId) => {
    setCartItems((prev) => {
      const target = prev.find((item) => item.id === itemId);
      if (target) syncStoreRemove(itemId, target.selectedVariants);
      return prev.filter((item) => item.id !== itemId);
    });
    showToast('Item removed from cart.');
  };

  const handleSaveForLater = (itemId) => {
    const target = cartItems.find((item) => item.id === itemId);
    if (!target) return;
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    setSavedItems((prev) => {
      if (prev.some((s) => s.id === target.id)) return prev;
      return [{ ...target, selected: true }, ...prev];
    });
    syncStoreRemove(itemId, target.selectedVariants);
    showToast('Saved for later.');
  };

  const handleMoveSavedToCart = (itemId) => {
    const target = savedItems.find((item) => item.id === itemId);
    if (!target) return;
    setSavedItems((prev) => prev.filter((item) => item.id !== itemId));
    setCartItems((prev) => {
      if (prev.some((c) => c.id === target.id)) {
        return prev.map((c) =>
          c.id === target.id
            ? { ...c, quantity: Math.min(10, c.quantity + 1), selected: true }
            : c
        );
      }
      return [{ ...target, selected: true }, ...prev];
    });
    showToast('Moved back to your cart.');
  };

  const handleDeleteSaved = (itemId) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== itemId));
    showToast('Removed from Saved for later.');
  };

  const handleToggleItemGift = (itemId) => {
    setCartItems((prev) => {
      const updated = prev.map((item) =>
        item.id === itemId ? { ...item, isGift: !item.isGift } : item
      );
      if (updated.some((item) => item.isGift)) {
        setOrderContainsGift(true);
      }
      return updated;
    });
  };

  const handleRestoreSampleItems = () => {
    setCartItems(cloneInitialCart());
    showToast('Sample items restored.');
  };

  // Navigation handlers
  const handleProceedToCheckout = () => {
    if (selectedItemCount === 0) return;
    setActiveStep(1);
    setView('checkout');
    scrollModuleTop();
  };

  const handleBackToCart = () => {
    setView('cart');
    scrollModuleTop();
  };

  // Checkout handlers
  const handleAddAddress = (newAddr) => {
    setAddresses((prev) => [...prev, newAddr]);
    setSelectedAddressId(newAddr.id);
    showToast('New shipping address added.');
  };

  const handleConfirmAddress = () => {
    setAddressConfirmed(true);
    setActiveStep(paymentConfirmed ? 3 : 2);
  };

  const handleConfirmPayment = () => {
    setPaymentConfirmed(true);
    setActiveStep(3);
  };

  const handleJumpToStep = (stepNumber) => {
    setActiveStep(stepNumber);
  };

  const handleApplyPromo = (code) => {
    const result = resolvePromoCode(code);
    if (!result.valid) {
      setPromoError(result.error);
      return;
    }
    setPromoError('');
    setAppliedPromo(result.promo);
    showToast(`Promo code ${result.promo.code} applied!`);
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoError('');
    showToast('Promo code removed.');
  };

  const handlePlaceOrder = () => {
    if (!addressConfirmed || !paymentConfirmed || selectedItemCount === 0) {
      return;
    }
    if (!selectedAddress) return;

    const totals = calculateOrderTotals({
      items: selectedItems,
      deliveryOptionId,
      appliedPromo,
    });

    const paymentSummary =
      paymentMethod === 'card'
        ? `Credit / Debit Card (${maskCardNumber(cardDetails.number)})`
        : paymentMethod === 'upi'
        ? `UPI (${upiId.trim()})`
        : 'Cash on Delivery (COD)';

    const orderSnapshot = {
      orderId: generateOrderId(),
      placedAt: new Date().toISOString(),
      address: { ...selectedAddress },
      paymentSummary,
      promoCode: appliedPromo?.code || null,
      deliveryLabel: totals.deliveryOption.label,
      estimatedDelivery: getDeliveryEstimateText(deliveryOptionId),
      orderContainsGift:
        orderContainsGift || selectedItems.some((item) => item.isGift),
      items: selectedItems.map((item) => ({ ...item })),
      totals,
    };

    setPlacedOrder(orderSnapshot);
    setView('confirmation');
    scrollModuleTop();
  };

  const handleContinueShopping = () => {
    store.clearCart();
    lastStoreIdsRef.current.clear();
    setCartItems(cloneInitialCart());
    setSavedItems(INITIAL_SAVED_ITEMS);
    setOrderContainsGift(false);
    setActiveStep(1);
    setAddressConfirmed(false);
    setPaymentConfirmed(false);
    setPaymentMethod('card');
    setCardDetails({
      number: '',
      name: store.user?.name || '',
      expiry: '',
      cvv: '',
    });
    setUpiId('');
    setAppliedPromo(null);
    setPromoError('');
    setDeliveryOptionId('standard');
    setPlacedOrder(null);
    setView('cart');
    scrollModuleTop();
  };

  const headerDeliveryCity = selectedAddress
    ? `${selectedAddress.city} ${selectedAddress.zip}`
    : 'San Francisco 94107';

  return (
    <div className="cc-root" data-module="cart-checkout" ref={rootRef}>
      <AppHeader
        view={view}
        selectedItemCount={selectedItemCount}
        searchValue={store.searchQuery}
        onSearchChange={store.setSearchQuery}
        onNavigateCart={handleBackToCart}
        onOpenMiniCart={() => setMiniCartOpen(true)}
        deliveryCity={headerDeliveryCity}
      />

      <main className="cc-main">
        {view === 'cart' && (
          <div className="cc-view-enter" key="view-cart">
            <ShoppingCartPage
              cartItems={cartItems}
              savedItems={savedItems}
              orderContainsGift={orderContainsGift}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAll={handleToggleSelectAll}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveItem={handleRemoveItem}
              onSaveForLater={handleSaveForLater}
              onToggleItemGift={handleToggleItemGift}
              onToggleOrderGift={setOrderContainsGift}
              onMoveSavedToCart={handleMoveSavedToCart}
              onDeleteSaved={handleDeleteSaved}
              onRestoreSampleItems={handleRestoreSampleItems}
              onProceedToCheckout={handleProceedToCheckout}
            />
          </div>
        )}

        {view === 'checkout' && (
          <div className="cc-view-enter" key="view-checkout">
            <CheckoutPage
              selectedItems={selectedItems}
              addresses={addresses}
              selectedAddressId={selectedAddressId}
              onSelectAddress={setSelectedAddressId}
              onAddAddress={handleAddAddress}
              activeStep={activeStep}
              addressConfirmed={addressConfirmed}
              paymentConfirmed={paymentConfirmed}
              onConfirmAddress={handleConfirmAddress}
              onConfirmPayment={handleConfirmPayment}
              onJumpToStep={handleJumpToStep}
              paymentMethod={paymentMethod}
              onChangePaymentMethod={setPaymentMethod}
              cardDetails={cardDetails}
              onChangeCardDetails={setCardDetails}
              upiId={upiId}
              onChangeUpiId={setUpiId}
              appliedPromo={appliedPromo}
              onApplyPromo={handleApplyPromo}
              onRemovePromo={handleRemovePromo}
              promoError={promoError}
              deliveryOptionId={deliveryOptionId}
              onChangeDeliveryOption={setDeliveryOptionId}
              onPlaceOrder={handlePlaceOrder}
              onBackToCart={handleBackToCart}
            />
          </div>
        )}

        {view === 'confirmation' && (
          <div className="cc-view-enter" key="view-confirmation">
            <OrderConfirmation
              order={placedOrder}
              onContinueShopping={handleContinueShopping}
            />
          </div>
        )}
      </main>

      <MiniCartDrawer
        isOpen={miniCartOpen}
        onClose={() => setMiniCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onToggleSelect={handleToggleSelect}
        onGoToCart={handleBackToCart}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {toastMessage && (
        <div className="cc-toast" role="status" aria-live="polite">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default CartCheckout;
