import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import {
  addUserAddress,
  createOrder,
  deleteSavedCard,
  deleteUserAddress,
  saveMaskedCard,
  updateUserAddress,
} from '../../../shared/utils/api.js';
import {
  calculateOrderTotals,
  formatINR,
  generateOrderId,
  generateTransactionRef,
  getEstimatedDeliveryDate,
  validatePromoCode,
} from '../utils/formatters.js';
import {
  loadSavedAddresses,
  loadSavedForLater,
  persistAddresses,
  persistSavedForLater,
  saveConfirmedOrder,
} from '../utils/orderStorage.js';
import { AddressStep } from './AddressStep.jsx';
import { CartIcon, LockIcon } from './CardNetworkBadges.jsx';
import { CartView } from './CartView.jsx';
import { MiniCartDrawer } from './MiniCartDrawer.jsx';
import { OrderConfirmationView } from './OrderConfirmationView.jsx';
import { OrderSummarySidebar } from './OrderSummarySidebar.jsx';
import { OtpVerificationModal } from './OtpVerificationModal.jsx';
import { PaymentFailedView } from './PaymentFailedView.jsx';
import { PaymentStep } from './PaymentStep.jsx';

export function CartCheckoutPage({
  initialView = 'cart',
  buyNowItem = null,
  onContinueShopping = undefined,
  onViewOrders = undefined,
}) {
  const {
    products,
    cart,
    cartCount,
    user,
    isBackendAuthenticated,
    setUserAddresses,
    setUserSavedCards,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  // Views: 'cart' | 'checkout' | 'failed' | 'confirmed'
  const [activeView, setActiveView] = useState(
    buyNowItem ? 'checkout' : initialView
  );
  const [fastTrackItem, setFastTrackItem] = useState(buyNowItem);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (buyNowItem) {
      setFastTrackItem(buyNowItem);
      setAddressExpanded(true);
      setActiveView('checkout');
    } else {
      setFastTrackItem(null);
      setActiveView(initialView);
    }
  }, [initialView, buyNowItem]);

  // Saved for later state
  const [savedForLater, setSavedForLater] = useState(() => loadSavedForLater());

  // Promo code state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');

  // Delivery & Checkout Step state
  const [addresses, setAddresses] = useState(() =>
    isBackendAuthenticated && Array.isArray(user?.addresses)
      ? user.addresses
      : loadSavedAddresses()
  );
  const [selectedAddressId, setSelectedAddressId] = useState(() => {
    const initial =
      isBackendAuthenticated && Array.isArray(user?.addresses)
        ? user.addresses
        : loadSavedAddresses();
    const def = initial.find((a) => a.isDefault) || initial[0];
    return def?.id || '';
  });

  useEffect(() => {
    if (isBackendAuthenticated && Array.isArray(user?.addresses)) {
      setAddresses(user.addresses);
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId((prev) =>
        user.addresses.some((a) => a.id === prev) ? prev : def?.id || ''
      );
    } else if (!isBackendAuthenticated) {
      const local = loadSavedAddresses();
      setAddresses(local);
      const def = local.find((a) => a.isDefault) || local[0];
      setSelectedAddressId(def?.id || '');
    }
  }, [isBackendAuthenticated, user?.id, user?.addresses]);
  const [addressExpanded, setAddressExpanded] = useState(true);
  const [deliverySpeed, setDeliverySpeed] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('card');

  // OTP Modal & Order Resolution state
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [pendingPaymentDetails, setPendingPaymentDetails] = useState(null);
  const [failureInfo, setFailureInfo] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const paymentSubmitRef = useRef(null);

  const checkoutItems = useMemo(() => {
    if (fastTrackItem) return [fastTrackItem];
    return cart;
  }, [fastTrackItem, cart]);

  const checkoutItemCount = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.quantity, 0),
    [checkoutItems]
  );

  const checkoutSubtotal = useMemo(
    () =>
      checkoutItems.reduce((sum, item) => {
        const unitPrice = item.product.discountPrice ?? item.product.price;
        return sum + unitPrice * item.quantity;
      }, 0),
    [checkoutItems]
  );

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        subtotal: checkoutSubtotal,
        promoCode: appliedPromoCode,
        deliverySpeed: activeView === 'cart' ? 'standard' : deliverySpeed,
      }),
    [checkoutSubtotal, appliedPromoCode, deliverySpeed, activeView]
  );

  // Cart Handlers
  const handleLoadSampleItems = () => {
    const item1 = products[0];
    const item2 = products[1];
    if (item1) addToCart(item1, 1, item1.variants?.[0] ? { [item1.variants[0].label]: item1.variants[0].options?.[0] } : {});
    if (item2) addToCart(item2, 1, item2.variants?.[0] ? { [item2.variants[0].label]: item2.variants[0].options?.[0] } : {});
  };

  const handleSaveForLater = (item) => {
    const exists = savedForLater.some(
      (s) =>
        s.product.id === item.product.id &&
        JSON.stringify(s.selectedVariants) === JSON.stringify(item.selectedVariants)
    );
    if (!exists) {
      const next = [item, ...savedForLater];
      setSavedForLater(next);
      persistSavedForLater(next);
    }
    removeFromCart(item.product.id, item.selectedVariants);
  };

  const handleMoveToCart = (item) => {
    addToCart(item.product, item.quantity || 1, item.selectedVariants || {});
    const next = savedForLater.filter(
      (s) =>
        !(
          s.product.id === item.product.id &&
          JSON.stringify(s.selectedVariants) === JSON.stringify(item.selectedVariants)
        )
    );
    setSavedForLater(next);
    persistSavedForLater(next);
  };

  const handleRemoveSavedItem = (productId, selectedVariants = {}) => {
    const next = savedForLater.filter(
      (s) =>
        !(
          s.product.id === productId &&
          JSON.stringify(s.selectedVariants) === JSON.stringify(selectedVariants)
        )
    );
    setSavedForLater(next);
    persistSavedForLater(next);
  };

  // Promo Handlers
  const handleApplyPromo = (rawCode) => {
    const result = validatePromoCode(rawCode, checkoutSubtotal);
    if (!result.valid) {
      setPromoError(result.error);
      return;
    }
    setPromoError('');
    setAppliedPromoCode(result.promo.code);
    setPromoCodeInput('');
  };

  const handleRemovePromo = () => {
    setAppliedPromoCode('');
    setPromoError('');
  };

  // Address Handlers (MongoDB when authenticated, localStorage fallback otherwise)
  const handleSaveAddress = async (savedAddr) => {
    const existsInState = addresses.some(
      (a) => a.id === savedAddr.id && !String(a.id).startsWith('addr-in-')
    );

    if (isBackendAuthenticated) {
      try {
        const res = existsInState
          ? await updateUserAddress(savedAddr.id, savedAddr)
          : await addUserAddress(savedAddr);
        if (Array.isArray(res?.addresses)) {
          setAddresses(res.addresses);
          setUserAddresses(res.addresses);
          const chosenId = res.address?.id || res.addresses[0]?.id || '';
          if (chosenId) setSelectedAddressId(chosenId);
          return;
        }
      } catch {
        // Fall through to local update if offline
      }
    }

    setAddresses((prev) => {
      const exists = prev.some((a) => a.id === savedAddr.id);
      let next = exists
        ? prev.map((a) => (a.id === savedAddr.id ? savedAddr : a))
        : [savedAddr, ...prev];

      if (savedAddr.isDefault) {
        next = next.map((a) => ({ ...a, isDefault: a.id === savedAddr.id }));
      }
      persistAddresses(next);
      return next;
    });
    setSelectedAddressId(savedAddr.id);
  };

  const handleDeleteAddress = async (addrId) => {
    if (isBackendAuthenticated && !String(addrId).startsWith('addr-in-')) {
      try {
        const res = await deleteUserAddress(addrId);
        if (Array.isArray(res?.addresses)) {
          setAddresses(res.addresses);
          setUserAddresses(res.addresses);
          if (selectedAddressId === addrId) {
            setSelectedAddressId(res.addresses[0]?.id || '');
          }
          return;
        }
      } catch {
        // Fall through to local update if offline
      }
    }

    setAddresses((prev) => {
      const remaining = prev.filter((a) => a.id !== addrId);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      persistAddresses(remaining);
      if (selectedAddressId === addrId) {
        setSelectedAddressId(remaining[0]?.id || '');
      }
      return remaining;
    });
  };

  const handleSetDefaultAddress = async (addrId) => {
    const target = addresses.find((a) => a.id === addrId);
    if (
      isBackendAuthenticated &&
      target &&
      !String(addrId).startsWith('addr-in-')
    ) {
      try {
        const res = await updateUserAddress(addrId, { ...target, isDefault: true });
        if (Array.isArray(res?.addresses)) {
          setAddresses(res.addresses);
          setUserAddresses(res.addresses);
          return;
        }
      } catch {
        // Fall through
      }
    }

    setAddresses((prev) => {
      const next = prev.map((a) => ({ ...a, isDefault: a.id === addrId }));
      persistAddresses(next);
      return next;
    });
  };

  // Saved Card Handlers
  const handleSaveCard = async (cardMetadata) => {
    if (!isBackendAuthenticated) return;
    try {
      const res = await saveMaskedCard(cardMetadata);
      if (Array.isArray(res?.savedCards)) {
        setUserSavedCards(res.savedCards);
      }
    } catch {
      // Non-blocking: order proceeds even if card-save fails
    }
  };

  const handleDeleteSavedCard = async (cardId) => {
    if (!isBackendAuthenticated) return;
    try {
      const res = await deleteSavedCard(cardId);
      if (Array.isArray(res?.savedCards)) {
        setUserSavedCards(res.savedCards);
      }
    } catch {
      // Ignore error cleanly
    }
  };

  // Order Finalization
  const finalizeConfirmedOrder = async (paymentDetails) => {
    const selectedAddress =
      addresses.find((a) => a.id === selectedAddressId) || addresses[0];
    const orderId = generateOrderId();
    const createdAt = new Date().toISOString();
    const estimatedDelivery = getEstimatedDeliveryDate(deliverySpeed);

    const normalizedItems = checkoutItems.map((item) => {
      const unitPrice = item.product.discountPrice ?? item.product.price;
      return {
        product: item.product,
        quantity: item.quantity,
        selectedVariants: item.selectedVariants || {},
        unitPrice,
        lineTotal: Number((unitPrice * item.quantity).toFixed(2)),
      };
    });

    const newOrder = {
      id: orderId,
      orderId,
      items: normalizedItems,
      address: selectedAddress,
      shippingTo: selectedAddress
        ? `${selectedAddress.fullName} — ${selectedAddress.flat}, ${selectedAddress.area}, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.pincode}`
        : '',
      paymentMethod: paymentDetails.label,
      paymentDetails,
      maskedCard: paymentDetails.maskedCard || null,
      subtotal: totals.subtotal,
      deliveryFee: totals.deliveryFee,
      shipping: totals.deliveryFee,
      discount: totals.discount,
      promoCode: appliedPromoCode || null,
      taxableValue: totals.taxableValue,
      estimatedGst: totals.estimatedGst,
      tax: totals.estimatedGst,
      cgst: totals.cgst,
      sgst: totals.sgst,
      total: totals.total,
      status: 'Ordered',
      createdAt,
      placedDate: new Date(createdAt).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      deliveryEstimate: `Estimated delivery: ${estimatedDelivery}`,
      estimatedDelivery,
    };

    if (isBackendAuthenticated) {
      try {
        await createOrder({
          orderId,
          userEmail: user?.email || 'customer@example.com',
          items: normalizedItems.map((item) => ({
            productId: item.product.id,
            title: item.product.title,
            price: item.unitPrice,
            quantity: item.quantity,
            image: item.product.images?.[0] || '',
            variant: item.selectedVariants || {},
          })),
          shippingAddress: selectedAddress
            ? {
                fullName: selectedAddress.fullName,
                mobile: selectedAddress.mobile || selectedAddress.phone,
                pincode: selectedAddress.pincode,
                flatBuilding: selectedAddress.flatBuilding || selectedAddress.flat,
                areaStreet: selectedAddress.areaStreet || selectedAddress.area,
                landmark: selectedAddress.landmark || '',
                city: selectedAddress.city,
                state: selectedAddress.state,
                addressType: selectedAddress.addressType || 'Home',
              }
            : {},
          paymentMethod: paymentDetails.method,
          paymentDetails: {
            maskedCard: paymentDetails.maskedCard || null,
            cardNetwork: paymentDetails.networkName || null,
            upiId: paymentDetails.upiId || null,
            bankName: paymentDetails.bankName || null,
          },
          pricing: {
            subtotal: totals.subtotal,
            delivery: totals.deliveryFee,
            gst: totals.estimatedGst,
            discount: totals.discount,
            total: totals.total,
          },
          status: 'Ordered',
          estimatedDelivery,
        });
      } catch {
        // Fallback: order still persists locally in localStorage
      }
    }

    saveConfirmedOrder(newOrder);
    setConfirmedOrder(newOrder);
    setOtpModalOpen(false);
    setActiveView('confirmed');

    if (fastTrackItem) {
      setFastTrackItem(null);
    } else {
      clearCart();
    }
    setAppliedPromoCode('');
  };

  const handleSubmitPayment = (paymentDetails) => {
    setPendingPaymentDetails(paymentDetails);
    if (paymentDetails.method === 'cod') {
      finalizeConfirmedOrder(paymentDetails);
      return;
    }
    setOtpModalOpen(true);
  };

  const handleOtpSuccess = () => {
    if (pendingPaymentDetails) {
      finalizeConfirmedOrder(pendingPaymentDetails);
    }
  };

  const handleOtpFailure = (reason) => {
    setOtpModalOpen(false);
    setFailureInfo({
      reason,
      transactionRef: generateTransactionRef(),
      paymentMethodLabel: pendingPaymentDetails?.label,
    });
    setActiveView('failed');
  };

  const handleProceedToCheckout = () => {
    setFastTrackItem(null);
    setAddressExpanded(true);
    setActiveView('checkout');
  };

  const handleBuyNowItem = (item) => {
    setFastTrackItem(item);
    setAddressExpanded(true);
    setActiveView('checkout');
  };

  return (
    <div className="cc-module-root" data-module="cart-checkout">
      {/* Compact Cart / Checkout Sub-Header (no duplicate global navbar) */}
      <div className="cc-top-bar cc-no-print">
        <div className="cc-top-bar-inner">
          <div className="cc-top-brand">
            <span className="cc-top-section-label">
              {activeView === 'cart' && 'Shopping Cart'}
              {activeView === 'checkout' && `Checkout (${checkoutItemCount} ${checkoutItemCount === 1 ? 'item' : 'items'})`}
              {activeView === 'failed' && 'Payment Status'}
              {activeView === 'confirmed' && 'Order Confirmation'}
            </span>
          </div>

          <div className="cc-top-actions">
            {activeView === 'checkout' && (
              <button
                type="button"
                className="cc-link-btn cc-top-back-link"
                onClick={() => {
                  setFastTrackItem(null);
                  setActiveView('cart');
                }}
              >
                Back to Cart
              </button>
            )}

            <button
              type="button"
              className="cc-mini-cart-trigger"
              onClick={() => setDrawerOpen(true)}
              aria-label={`Open mini cart drawer with ${cartCount} items`}
            >
              <CartIcon size={17} />
              <span>Mini Cart</span>
              <span className="cc-mini-cart-badge cc-tabular">{cartCount}</span>
            </button>

            <span className="cc-secure-badge">
              <LockIcon size={14} />
              <span>Secure Checkout</span>
            </span>
          </div>
        </div>
      </div>

      <div className="cc-container">
        {activeView === 'cart' && (
          <CartView
            cart={cart}
            cartCount={cartCount}
            savedForLater={savedForLater}
            totals={totals}
            promoCodeInput={promoCodeInput}
            appliedPromoCode={appliedPromoCode}
            promoError={promoError}
            onPromoInputChange={setPromoCodeInput}
            onApplyPromo={handleApplyPromo}
            onRemovePromo={handleRemovePromo}
            onUpdateQuantity={updateCartQuantity}
            onRemoveItem={removeFromCart}
            onSaveForLater={handleSaveForLater}
            onMoveToCart={handleMoveToCart}
            onRemoveSavedItem={handleRemoveSavedItem}
            onLoadSampleItems={handleLoadSampleItems}
            onProceedToCheckout={handleProceedToCheckout}
            onBuyNowItem={handleBuyNowItem}
          />
        )}

        {activeView === 'checkout' && (
          <div className="cc-two-col-layout">
            <div className="cc-main-col">
              <AddressStep
                addresses={addresses}
                selectedAddressId={selectedAddressId}
                isExpanded={addressExpanded}
                onSelectAddress={setSelectedAddressId}
                onSaveAddress={handleSaveAddress}
                onDeleteAddress={handleDeleteAddress}
                onSetDefaultAddress={handleSetDefaultAddress}
                onConfirmAddress={() => setAddressExpanded(false)}
                onExpandStep={() => setAddressExpanded(true)}
              />

              <PaymentStep
                isExpanded={!addressExpanded}
                items={checkoutItems}
                totals={totals}
                deliverySpeed={deliverySpeed}
                onChangeDeliverySpeed={setDeliverySpeed}
                selectedMethod={paymentMethod}
                onSelectMethod={setPaymentMethod}
                onSubmitPayment={handleSubmitPayment}
                submitTriggerRef={paymentSubmitRef}
                savedCards={user?.savedCards || []}
                isBackendAuthenticated={isBackendAuthenticated}
                onSaveCard={handleSaveCard}
                onDeleteSavedCard={handleDeleteSavedCard}
              />
            </div>

            <div className="cc-sidebar-col">
              <OrderSummarySidebar
                totals={totals}
                itemCount={checkoutItemCount}
                promoCodeInput={promoCodeInput}
                appliedPromoCode={appliedPromoCode}
                promoError={promoError}
                onPromoInputChange={setPromoCodeInput}
                onApplyPromo={handleApplyPromo}
                onRemovePromo={handleRemovePromo}
                hidePrimaryButton={false}
                primaryButtonLabel={
                  addressExpanded
                    ? 'Confirm Address to Continue'
                    : paymentMethod === 'cod'
                    ? `Place Order ${formatINR(totals.total)}`
                    : `Review Order & Pay ${formatINR(totals.total)}`
                }
                primaryButtonDisabled={addressExpanded}
                primaryButtonVariant={addressExpanded ? 'primary' : 'accent'}
                onPrimaryAction={() => paymentSubmitRef.current?.()}
                secondaryNote={
                  addressExpanded
                    ? 'Select a delivery address and click "Deliver to this address" to continue.'
                    : 'Your payment is encrypted with 3-D Secure OTP verification.'
                }
              />
            </div>
          </div>
        )}

        {activeView === 'failed' && (
          <PaymentFailedView
            failureReason={failureInfo?.reason}
            transactionRef={failureInfo?.transactionRef}
            orderTotal={totals.total}
            paymentMethodLabel={failureInfo?.paymentMethodLabel}
            onRetryPayment={() => {
              setActiveView('checkout');
              setAddressExpanded(false);
              setOtpModalOpen(true);
            }}
            onChangePaymentMethod={() => {
              setActiveView('checkout');
              setAddressExpanded(false);
            }}
          />
        )}

        {activeView === 'confirmed' && (
          <OrderConfirmationView
            order={confirmedOrder}
            onContinueShopping={onContinueShopping}
            onViewOrders={onViewOrders}
          />
        )}
      </div>

      <MiniCartDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onViewCart={() => {
          setFastTrackItem(null);
          setActiveView('cart');
        }}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <OtpVerificationModal
        isOpen={otpModalOpen}
        defaultEmail={user?.email}
        orderTotal={totals.total}
        paymentInfo={pendingPaymentDetails}
        onClose={() => setOtpModalOpen(false)}
        onPaymentSuccess={handleOtpSuccess}
        onPaymentFailure={handleOtpFailure}
      />
    </div>
  );
}

export default CartCheckoutPage;
