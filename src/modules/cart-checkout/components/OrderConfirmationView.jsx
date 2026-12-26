import React from 'react';
import { formatINR, formatOrderDateTime } from '../utils/formatters.js';
import { CheckCircleIcon, PrinterIcon } from './CardNetworkBadges.jsx';

export function OrderConfirmationView({
  order = null,
  onContinueShopping = undefined,
  onViewOrders = undefined,
}) {
  if (!order) return null;

  const {
    orderId,
    createdAt,
    estimatedDelivery,
    address,
    paymentDetails,
    items,
    subtotal,
    deliveryFee,
    discount,
    promoCode,
    taxableValue,
    estimatedGst,
    cgst,
    sgst,
    total,
  } = order;

  const handlePrint = () => {
    window.print();
  };

  const handleContinueShopping = () => {
    if (onContinueShopping) {
      onContinueShopping();
      return;
    }
    window.location.assign('/');
  };

  const handleViewOrders = () => {
    if (onViewOrders) {
      onViewOrders();
      return;
    }
    window.location.assign('/orders');
  };

  const invoiceNumber = `INV-IN-${orderId.replace(/[^A-Z0-9]/g, '').slice(-10)}`;

  return (
    <section className="cc-confirmation-wrap" aria-label="Order Confirmation and Tax Invoice">
      {/* Screen Confirmation Banner (hidden in print or adapted cleanly) */}
      <div className="cc-card cc-confirm-banner cc-no-print">
        <div className="cc-confirm-banner-main">
          <div className="cc-confirm-icon">
            <CheckCircleIcon size={28} />
          </div>
          <div>
            <h2 className="cc-confirm-title">Order placed, thank you!</h2>
            <p className="cc-confirm-sub">
              Confirmation has been recorded. Your order ID is{' '}
              <strong className="cc-tabular">{orderId}</strong>.
            </p>
            <p className="cc-confirm-delivery">
              Estimated delivery: <strong>{estimatedDelivery}</strong>
            </p>
          </div>
        </div>

        <div className="cc-confirm-top-actions">
          <button
            type="button"
            className="cc-btn cc-btn-secondary"
            onClick={handlePrint}
          >
            <PrinterIcon size={16} />
            <span>Print Pay Slip / Invoice</span>
          </button>
        </div>
      </div>

      {/* Official Printable Tax Invoice / Payment Receipt Card */}
      <div className="cc-card cc-invoice-sheet" id="cc-printable-invoice">
        <div className="cc-invoice-header">
          <div>
            <p className="cc-invoice-brand">Norment India Retail Pvt. Ltd.</p>
            <h3 className="cc-invoice-doc-title">Tax Invoice / Payment Receipt</h3>
            <p className="cc-invoice-seller-meta">
              Sold by: Norment Fulfilment Services India, Plot 42, Madhapur, Hyderabad,
              Telangana – 500081
            </p>
            <p className="cc-invoice-seller-meta cc-tabular">
              GSTIN: 36AABCS1429B1Z5 · PAN: AABCS1429B
            </p>
          </div>

          <div className="cc-invoice-order-meta">
            <div>
              <span>Order ID:</span>
              <strong className="cc-tabular">{orderId}</strong>
            </div>
            <div>
              <span>Invoice No.:</span>
              <strong className="cc-tabular">{invoiceNumber}</strong>
            </div>
            <div>
              <span>Order Date &amp; Time:</span>
              <strong className="cc-tabular">{formatOrderDateTime(createdAt)}</strong>
            </div>
            <div>
              <span>Estimated Delivery:</span>
              <strong>{estimatedDelivery}</strong>
            </div>
          </div>
        </div>

        <div className="cc-invoice-parties-grid">
          <div className="cc-invoice-box">
            <h4>Billing &amp; Shipping Address</h4>
            {address && (
              <>
                <p className="cc-party-name">
                  {address.fullName} ({address.addressType})
                </p>
                <p>{address.flat}</p>
                <p>
                  {address.area}
                  {address.landmark ? `, ${address.landmark}` : ''}
                </p>
                <p>
                  {address.city}, {address.state} –{' '}
                  <span className="cc-tabular">{address.pincode}</span>
                </p>
                <p className="cc-tabular">Phone: +91 {address.phone}</p>
              </>
            )}
          </div>

          <div className="cc-invoice-box">
            <h4>Payment Details</h4>
            {paymentDetails?.method === 'card' ? (
              <>
                <p className="cc-party-name">
                  {paymentDetails.networkName} Card ({paymentDetails.label})
                </p>
                <p className="cc-tabular">
                  Card Number: <strong>{paymentDetails.maskedCard}</strong>
                </p>
                {paymentDetails.cardHolder && (
                  <p>Cardholder: {paymentDetails.cardHolder}</p>
                )}
                <p className="cc-text-success">Status: Paid &amp; Verified (3-D Secure)</p>
              </>
            ) : paymentDetails?.method === 'upi' ? (
              <>
                <p className="cc-party-name">UPI Instant Payment</p>
                <p>UPI ID: {paymentDetails.upiId}</p>
                {paymentDetails.holderName && (
                  <p>Account Name: {paymentDetails.holderName}</p>
                )}
                <p className="cc-text-success">Status: Paid &amp; Verified</p>
              </>
            ) : paymentDetails?.method === 'netbanking' ? (
              <>
                <p className="cc-party-name">Net Banking</p>
                <p>Bank: {paymentDetails.bankName}</p>
                <p className="cc-text-success">Status: Paid &amp; Verified</p>
              </>
            ) : (
              <>
                <p className="cc-party-name">Cash on Delivery / Pay on Delivery</p>
                <p>Pay via Cash or UPI QR at your doorstep upon delivery.</p>
                <p>Status: Payment Pending at Delivery</p>
              </>
            )}
          </div>
        </div>

        {/* Itemized Products Table */}
        <div className="cc-invoice-table-wrap">
          <table className="cc-invoice-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product Description</th>
                <th className="cc-num-col">Qty</th>
                <th className="cc-num-col">Unit Price</th>
                <th className="cc-num-col">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => {
                const unitPrice = item.unitPrice ?? item.product.discountPrice ?? item.product.price;
                const lineTotal = item.lineTotal ?? unitPrice * item.quantity;
                const variants = Object.entries(item.selectedVariants || {})
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(', ');
                return (
                  <tr key={`${item.product.id}-${idx}`}>
                    <td className="cc-tabular">{idx + 1}</td>
                    <td>
                      <div className="cc-invoice-item-name">{item.product.title}</div>
                      {variants && (
                        <div className="cc-invoice-item-variant">{variants}</div>
                      )}
                    </td>
                    <td className="cc-num-col cc-tabular">{item.quantity}</td>
                    <td className="cc-num-col cc-tabular">{formatINR(unitPrice)}</td>
                    <td className="cc-num-col cc-tabular">{formatINR(lineTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Totals & GST Breakdown */}
        <div className="cc-invoice-totals-wrap">
          <div className="cc-invoice-tax-note">
            <p>
              <strong>GST Breakdown (18% Included):</strong>
            </p>
            <p className="cc-tabular">
              Taxable Value: {formatINR(taxableValue)} · CGST (9%): {formatINR(cgst)} ·
              SGST (9%): {formatINR(sgst)}
            </p>
            <p className="cc-invoice-computer-note">
              This is a computer-generated invoice and does not require a physical signature.
            </p>
          </div>

          <dl className="cc-invoice-totals-list">
            <div>
              <dt>Items Subtotal:</dt>
              <dd className="cc-tabular">{formatINR(subtotal)}</dd>
            </div>
            <div>
              <dt>Delivery Charges:</dt>
              <dd className="cc-tabular">
                {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
              </dd>
            </div>
            {discount > 0 && (
              <div className="cc-text-success">
                <dt>Promo Discount ({promoCode}):</dt>
                <dd className="cc-tabular">-{formatINR(discount)}</dd>
              </div>
            )}
            <div>
              <dt>Included GST (18%):</dt>
              <dd className="cc-tabular">{formatINR(estimatedGst)}</dd>
            </div>
            <div className="cc-invoice-grand-total">
              <dt>Grand Total:</dt>
              <dd className="cc-tabular">{formatINR(total)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Prominent Post-Order Navigation Actions */}
      <div className="cc-confirm-footer-actions cc-no-print">
        <button
          type="button"
          className="cc-btn cc-btn-primary cc-btn-lg"
          onClick={handleContinueShopping}
        >
          Continue Shopping
        </button>
        <button
          type="button"
          className="cc-btn cc-btn-accent cc-btn-lg"
          onClick={handleViewOrders}
        >
          View &amp; Track Your Orders
        </button>
      </div>
    </section>
  );
}
