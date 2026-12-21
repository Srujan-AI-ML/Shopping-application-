import React from 'react';
import { calculateOrderTotals } from '../utils/pricing.js';
import { AddressStep } from './AddressStep.jsx';
import { CheckoutSummaryBox } from './CheckoutSummaryBox.jsx';
import { PaymentStep } from './PaymentStep.jsx';
import { ReviewStep } from './ReviewStep.jsx';

export function CheckoutPage({
  selectedItems,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  activeStep,
  addressConfirmed,
  paymentConfirmed,
  onConfirmAddress,
  onConfirmPayment,
  onJumpToStep,
  paymentMethod,
  onChangePaymentMethod,
  cardDetails,
  onChangeCardDetails,
  upiId,
  onChangeUpiId,
  appliedPromo,
  onApplyPromo,
  onRemovePromo,
  promoError,
  deliveryOptionId,
  onChangeDeliveryOption,
  onPlaceOrder,
  onBackToCart,
}) {
  const totals = calculateOrderTotals({
    items: selectedItems,
    deliveryOptionId,
    appliedPromo,
  });

  const canPlaceOrder =
    addressConfirmed && paymentConfirmed && totals.itemCount > 0;

  return (
    <div className="cc-container cc-container--checkout">
      <div className="cc-breadcrumb-row">
        <button
          type="button"
          className="cc-link-btn"
          onClick={onBackToCart}
        >
          ← Back to shopping cart
        </button>
      </div>

      <div className="cc-checkout-layout">
        <div className="cc-checkout-steps">
          <AddressStep
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={onSelectAddress}
            onAddAddress={onAddAddress}
            isExpanded={activeStep === 1}
            isConfirmed={addressConfirmed}
            onConfirm={onConfirmAddress}
            onChangeRequest={() => onJumpToStep(1)}
          />

          <PaymentStep
            paymentMethod={paymentMethod}
            onChangePaymentMethod={onChangePaymentMethod}
            cardDetails={cardDetails}
            onChangeCardDetails={onChangeCardDetails}
            upiId={upiId}
            onChangeUpiId={onChangeUpiId}
            appliedPromo={appliedPromo}
            onApplyPromo={onApplyPromo}
            onRemovePromo={onRemovePromo}
            promoError={promoError}
            isExpanded={activeStep === 2}
            isConfirmed={paymentConfirmed}
            onConfirm={onConfirmPayment}
            onChangeRequest={() => onJumpToStep(2)}
          />

          <ReviewStep
            items={selectedItems}
            deliveryOptionId={deliveryOptionId}
            onChangeDeliveryOption={onChangeDeliveryOption}
            orderTotalCents={totals.orderTotalCents}
            canPlaceOrder={canPlaceOrder}
            isExpanded={activeStep === 3}
            onPlaceOrder={onPlaceOrder}
          />
        </div>

        <div className="cc-checkout-sidebar">
          <CheckoutSummaryBox
            totals={totals}
            appliedPromo={appliedPromo}
            canPlaceOrder={canPlaceOrder}
            onPlaceOrder={onPlaceOrder}
          />
        </div>
      </div>
    </div>
  );
}
