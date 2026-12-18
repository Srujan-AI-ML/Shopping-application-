import { useState } from 'react';

function buildInvoiceText(order) {
  const lines = [
    `SHOPSPHERE TAX INVOICE / ORDER RECEIPT`,
    `=======================================`,
    `Order ID: ${order.id}`,
    `Order Date: ${order.placedLabel}`,
    `Order Status: ${order.status}`,
    `Recipient: ${order.recipientName}`,
    `Shipping Address: ${order.shippingAddress}`,
    `Billing Address: ${order.billingAddress}`,
    `Payment Method: ${order.paymentMethod} (${order.paymentStatus})`,
    ``,
    `ITEMS:`,
    ...(order.items || []).map(
      (item, idx) =>
        `${idx + 1}. ${item.product?.title || 'Item'} | Qty: ${item.quantity} | Unit: $${item.unitPrice.toFixed(2)} | Total: $${item.lineTotal.toFixed(2)}`
    ),
    ``,
    `Item Subtotal:    $${order.subtotal.toFixed(2)}`,
    `Delivery Charges: $${(order.deliveryCharges || 0).toFixed(2)}`,
    `Item Discounts:   -$${(order.discount || 0).toFixed(2)}`,
    `Coupon Savings:   -$${(order.couponSavings || 0).toFixed(2)}`,
    `Estimated Tax:    $${order.tax.toFixed(2)}`,
    `---------------------------------------`,
    `GRAND TOTAL:      $${order.total.toFixed(2)}`,
  ];
  return lines.join('\n');
}

export function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const handleDownloadInvoice = () => {
    const text = buildInvoiceText(order);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Order details for ${order.id}`}
      onClick={onClose}
    >
      <div className="ao-wl-modal ao-wl-modal--lg" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <div>
            <h3 className="ao-wl-modal-title">Order Details — {order.id}</h3>
            <p className="ao-field-hint" style={{ margin: '2px 0 0 0' }}>
              Ordered on {order.placedLabel} • Status: <strong>{order.status}</strong>
            </p>
          </div>
          <button
            type="button"
            className="ao-wl-modal-close"
            aria-label="Close order details"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="ao-ord-details-summary">
          <div className="ao-detail-item">
            <div className="ao-detail-label">Shipping Address</div>
            <div className="ao-detail-value">{order.shippingAddress}</div>
          </div>
          <div className="ao-detail-item">
            <div className="ao-detail-label">Billing Address</div>
            <div className="ao-detail-value">{order.billingAddress}</div>
          </div>
          <div className="ao-detail-item">
            <div className="ao-detail-label">Payment Method &amp; Status</div>
            <div className="ao-detail-value">
              {order.paymentMethod} ({order.paymentStatus})
            </div>
          </div>
          <div className="ao-detail-item">
            <div className="ao-detail-label">Order Summary</div>
            <div className="ao-detail-value">
              Subtotal: ${order.subtotal.toFixed(2)} • Delivery: $
              {(order.deliveryCharges || 0).toFixed(2)} • Discounts: -$
              {(order.discount || 0).toFixed(2)} • Coupon: -$
              {(order.couponSavings || 0).toFixed(2)} • Tax: ${order.tax.toFixed(2)} •{' '}
              <strong>Grand Total: ${order.total.toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <h4 className="ao-ord-timeline-title" style={{ marginTop: '14px' }}>
          Items in this Order
        </h4>
        <div className="ao-ord-modal-items">
          {(order.items || []).map((item) => (
            <div key={item.itemId} className="ao-ord-modal-item">
              <img
                src={item.product?.images?.[0]}
                alt={item.product?.title}
                className="ao-order-item-thumb"
              />
              <div style={{ flex: 1 }}>
                <div className="ao-order-item-title">{item.product?.title}</div>
                <div className="ao-field-hint">
                  {item.product?.description?.slice(0, 110)}...
                </div>
                <div className="ao-order-item-meta">
                  <span>Qty: {item.quantity}</span>
                  <span>• ${item.unitPrice.toFixed(2)} each</span>
                  {item.status && item.status !== 'Active' && (
                    <span>• Status: {item.status}</span>
                  )}
                </div>
              </div>
              <strong>${item.lineTotal.toFixed(2)}</strong>
            </div>
          ))}
        </div>

        <div className="ao-form-actions" style={{ marginTop: '16px' }}>
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={() => window.print()}
          >
            Print Invoice
          </button>
          <button
            type="button"
            className="ao-wl-btn-yellow"
            onClick={handleDownloadInvoice}
          >
            Download Invoice
          </button>
        </div>
      </div>
    </div>
  );
}

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Found a better price elsewhere',
  'Shipping time is too long',
  'Need to change shipping address or payment',
  'Item no longer needed',
];

export function CancelOrderModal({ order, onClose, onConfirmCancel }) {
  const activeItems = (order?.items || []).filter((i) => i.status !== 'Cancelled');
  const [selectedIds, setSelectedIds] = useState(
    activeItems.map((i) => i.itemId)
  );
  const [reason, setReason] = useState(CANCEL_REASONS[0]);
  const [confirming, setConfirming] = useState(false);

  if (!order) return null;

  const estimatedRefund = activeItems
    .filter((i) => selectedIds.includes(i.itemId))
    .reduce((sum, i) => sum + i.lineTotal, 0);

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Cancel items in ${order.id}`}
      onClick={onClose}
    >
      <div className="ao-wl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">Cancel Items — {order.id}</h3>
          <button type="button" className="ao-wl-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="ao-alert ao-alert--info" style={{ marginBottom: '12px' }}>
          <span>
            This order is eligible for cancellation before dispatch. Estimated refund:{' '}
            <strong>${estimatedRefund.toFixed(2)}</strong> to {order.paymentMethod}.
          </span>
        </div>

        <div className="ao-wl-checkbox-stack">
          {activeItems.map((item) => (
            <label key={item.itemId} className="ao-checkbox-label">
              <input
                type="checkbox"
                className="ao-checkbox"
                checked={selectedIds.includes(item.itemId)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedIds((prev) => [...prev, item.itemId]);
                  } else {
                    setSelectedIds((prev) => prev.filter((id) => id !== item.itemId));
                  }
                }}
              />
              <span>
                {item.product?.title} (${item.lineTotal.toFixed(2)})
              </span>
            </label>
          ))}
        </div>

        <div className="ao-field" style={{ marginTop: '12px' }}>
          <label className="ao-label" htmlFor="ao-cancel-reason">
            Cancellation Reason
          </label>
          <select
            id="ao-cancel-reason"
            className="ao-select"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {CANCEL_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="ao-form-actions" style={{ marginTop: '16px' }}>
          <button type="button" className="ao-amz-btn-secondary" onClick={onClose}>
            Keep Order
          </button>
          {confirming ? (
            <button
              type="button"
              className="ao-amz-btn-danger"
              disabled={selectedIds.length === 0}
              onClick={() => onConfirmCancel(order.id, selectedIds, reason, estimatedRefund)}
            >
              Confirm Cancellation
            </button>
          ) : (
            <button
              type="button"
              className="ao-wl-btn-yellow"
              disabled={selectedIds.length === 0}
              onClick={() => setConfirming(true)}
            >
              Request Cancellation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

const RETURN_REASONS = [
  'Damaged or defective product',
  'Wrong item received',
  'Performance or quality not as expected',
  'Missing parts or accessories',
  'No longer needed',
];

export function ReturnReplaceModal({ order, onClose, onSubmitReturn }) {
  const eligibleItems = (order?.items || []).filter((i) => !i.returnStatus);
  const [selectedIds, setSelectedIds] = useState(
    eligibleItems.length > 0 ? [eligibleItems[0].itemId] : []
  );
  const [resolution, setResolution] = useState('Refund');
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [pickupOption, setPickupOption] = useState('Courier Doorstep Pickup');
  const [comments, setComments] = useState('');
  const [imageName, setImageName] = useState('');
  const [error, setError] = useState('');

  if (!order) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, WEBP).');
      return;
    }
    setError('');
    setImageName(file.name);
  };

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Return or replace items in ${order.id}`}
      onClick={onClose}
    >
      <div className="ao-wl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">Return or Replace Items — {order.id}</h3>
          <button type="button" className="ao-wl-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <p className="ao-field-hint" style={{ marginTop: 0 }}>
          Return eligible until <strong>{order.returnEligibleUntil || '30 days from delivery'}</strong>.
        </p>

        {error && (
          <div className="ao-alert ao-alert--error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <div className="ao-wl-checkbox-stack">
          {eligibleItems.map((item) => (
            <label key={item.itemId} className="ao-checkbox-label">
              <input
                type="checkbox"
                className="ao-checkbox"
                checked={selectedIds.includes(item.itemId)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedIds((prev) => [...prev, item.itemId]);
                  } else {
                    setSelectedIds((prev) => prev.filter((id) => id !== item.itemId));
                  }
                }}
              />
              <span>{item.product?.title}</span>
            </label>
          ))}
        </div>

        <div className="ao-form-grid" style={{ marginTop: '12px' }}>
          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-ret-res">
              Resolution
            </label>
            <select
              id="ao-ret-res"
              className="ao-select"
              value={resolution}
              onChange={(e) => setResolution(e.target.value)}
            >
              <option value="Refund">Refund to original payment method</option>
              <option value="Replacement">Replacement (same item)</option>
            </select>
          </div>

          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-ret-pickup">
              Pickup Option
            </label>
            <select
              id="ao-ret-pickup"
              className="ao-select"
              value={pickupOption}
              onChange={(e) => setPickupOption(e.target.value)}
            >
              <option value="Courier Doorstep Pickup">Courier Doorstep Pickup</option>
              <option value="Drop-off at ShopSphere Hub">Drop-off at ShopSphere Hub</option>
            </select>
          </div>
        </div>

        <div className="ao-field" style={{ marginTop: '10px' }}>
          <label className="ao-label" htmlFor="ao-ret-reason">
            Return Reason
          </label>
          <select
            id="ao-ret-reason"
            className="ao-select"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {RETURN_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="ao-field" style={{ marginTop: '10px' }}>
          <label className="ao-label" htmlFor="ao-ret-comments">
            Additional Comments
          </label>
          <input
            id="ao-ret-comments"
            type="text"
            className="ao-input"
            placeholder="Describe issue (optional)..."
            value={comments}
            onChange={(e) => setComments(e.target.value)}
          />
        </div>

        <div className="ao-field" style={{ marginTop: '10px' }}>
          <label className="ao-label" htmlFor="ao-ret-photo">
            Damage / Defect Photo <span className="ao-label-optional">(Optional)</span>
          </label>
          <input
            id="ao-ret-photo"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          {imageName && <span className="ao-field-hint">Attached: {imageName}</span>}
        </div>

        <div className="ao-form-actions" style={{ marginTop: '16px' }}>
          <button type="button" className="ao-amz-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="ao-wl-btn-yellow"
            disabled={selectedIds.length === 0}
            onClick={() =>
              onSubmitReturn(order.id, selectedIds, {
                resolution,
                reason,
                pickupOption,
                comments,
                imageName,
              })
            }
          >
            Confirm Return Request
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReviewModal({
  product,
  existingReview,
  onClose,
  onSaveReview,
  onDeleteReview,
}) {
  const [rating, setRating] = useState(existingReview?.rating || 5);
  const [title, setTitle] = useState(existingReview?.title || '');
  const [body, setBody] = useState(existingReview?.body || '');
  const [error, setError] = useState('');

  if (!product) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError('Please enter both a review headline and description.');
      return;
    }
    onSaveReview({
      productId: product.id,
      rating,
      title: title.trim(),
      body: body.trim(),
      verifiedPurchase: true,
    });
  };

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Review ${product.title}`}
      onClick={onClose}
    >
      <div className="ao-wl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">
            {existingReview ? 'Edit Your Review' : 'Write a Product Review'}
          </h3>
          <button type="button" className="ao-wl-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <p className="ao-field-hint" style={{ marginTop: 0 }}>
          {product.title} • <strong style={{ color: '#007600' }}>Verified Purchase</strong>
        </p>

        {error && (
          <div className="ao-alert ao-alert--error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="ao-form" onSubmit={handleSubmit}>
          <div className="ao-field">
            <span className="ao-label">Overall Rating</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="ao-ord-star-btn"
                  aria-label={`${star} stars`}
                  onClick={() => setRating(star)}
                  style={{ color: star <= rating ? '#FFA41C' : '#D5D9D9' }}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-rev-title">
              Add a headline
            </label>
            <input
              id="ao-rev-title"
              type="text"
              className="ao-input"
              placeholder="What's most important to know?"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
            />
          </div>

          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-rev-body">
              Add a written review
            </label>
            <textarea
              id="ao-rev-body"
              rows={3}
              className="ao-textarea"
              placeholder="What did you like or dislike?"
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                setError('');
              }}
            />
          </div>

          <div className="ao-form-actions">
            {existingReview && (
              <button
                type="button"
                className="ao-wl-link-danger"
                onClick={() => onDeleteReview(product.id)}
              >
                Delete Review
              </button>
            )}
            <button type="button" className="ao-amz-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ao-wl-btn-yellow">
              Submit Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const SUPPORT_TOPICS = [
  'Missing products',
  'Damaged products',
  'Incorrect products',
  'Delivery delay',
  'Payment problem',
  'Cancellation issue',
  'Return issue',
  'Refund issue',
];

export function SupportModal({ order, tickets, onClose, onCreateTicket }) {
  const [topic, setTopic] = useState(SUPPORT_TOPICS[0]);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!details.trim()) {
      setError('Please describe your issue before submitting a ticket.');
      return;
    }
    onCreateTicket({
      orderId: order?.id || 'General',
      topic,
      details: details.trim(),
    });
    setDetails('');
    setError('');
  };

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Support"
      onClick={onClose}
    >
      <div className="ao-wl-modal ao-wl-modal--lg" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">
            Customer Support {order ? `— ${order.id}` : ''}
          </h3>
          <button type="button" className="ao-wl-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {error && (
          <div className="ao-alert ao-alert--error" role="alert">
            <span>{error}</span>
          </div>
        )}

        <form className="ao-form" onSubmit={handleSubmit}>
          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-sup-topic">
              Issue Category
            </label>
            <select
              id="ao-sup-topic"
              className="ao-select"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              {SUPPORT_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-sup-details">
              Describe your issue
            </label>
            <textarea
              id="ao-sup-details"
              rows={3}
              className="ao-textarea"
              placeholder="Provide details for our support team..."
              value={details}
              onChange={(e) => {
                setDetails(e.target.value);
                setError('');
              }}
            />
          </div>

          <div className="ao-form-actions">
            <button type="button" className="ao-amz-btn-secondary" onClick={onClose}>
              Close
            </button>
            <button type="submit" className="ao-wl-btn-yellow">
              Raise Support Ticket
            </button>
          </div>
        </form>

        {tickets.length > 0 && (
          <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #D5D9D9' }}>
            <h4 className="ao-ord-timeline-title">Support Ticket History</h4>
            <div className="ao-ord-ticket-list">
              {tickets.map((t) => (
                <div key={t.ticketId} className="ao-ord-ticket-row">
                  <div>
                    <strong className="ao-detail-value--mono">{t.ticketId}</strong> •{' '}
                    <span>{t.topic}</span> ({t.orderId})
                    <div className="ao-field-hint">{t.details}</div>
                  </div>
                  <span className="ao-wl-tag">{t.status}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
