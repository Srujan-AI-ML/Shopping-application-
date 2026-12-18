import { useState } from 'react';

const COMPACT_STAGES = [
  'Order Placed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
];

function getCompactStageIndex(status) {
  if (status === 'Delivered') return 4;
  if (status === 'Out for Delivery' || status === 'Delivery Attempt Failed') return 3;
  if (
    status === 'Shipped' ||
    status === 'In Transit' ||
    status === 'Reached Nearest Delivery Hub' ||
    status === 'Delivery Delayed'
  ) {
    return 2;
  }
  if (status === 'Packed' || status === 'Ready for Shipment') return 1;
  return 0;
}

export function OrderTrackingStepper({
  status,
  stepDetails = {},
  compact = true,
}) {
  const isCancelled = status === 'Cancelled';
  const currentIdx = getCompactStageIndex(status);

  if (compact) {
    return (
      <div
        className="ao-stepper"
        role="region"
        aria-label={`Order tracking progress: ${status}`}
      >
        <ol className="ao-ord-stepper-list">
          {COMPACT_STAGES.map((stage, idx) => {
            const isDeliveredFinal = status === 'Delivered' && idx === 4;
            const isCompleted = !isCancelled && (idx < currentIdx || isDeliveredFinal);
            const isCurrent = !isCancelled && idx === currentIdx && !isDeliveredFinal;

            return (
              <li
                key={stage}
                className={`ao-step ${isCompleted ? 'ao-step--completed' : ''} ${
                  isCurrent ? 'ao-step--current' : ''
                }`.trim()}
              >
                <div className="ao-step-track-row">
                  <span
                    className={`ao-step-node ${
                      isCancelled
                        ? 'ao-step-node--cancelled'
                        : isCompleted
                        ? 'ao-step-node--completed'
                        : isCurrent
                        ? 'ao-step-node--current'
                        : 'ao-step-node--upcoming'
                    }`.trim()}
                  >
                    {isCancelled && idx === 0 ? '✕' : isCompleted ? '✓' : idx + 1}
                  </span>
                  {idx < COMPACT_STAGES.length - 1 && (
                    <span
                      className={`ao-step-connector ${
                        !isCancelled && idx < currentIdx
                          ? 'ao-step-connector--filled'
                          : ''
                      }`.trim()}
                    />
                  )}
                </div>
                <div className="ao-step-content">
                  <div className="ao-step-label">
                    {isCancelled && idx === 0 ? 'Cancelled' : stage}
                  </div>
                  {stepDetails[stage] && (
                    <div className="ao-step-detail">{stepDetails[stage]}</div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  return null;
}

export function TrackPackagePanel({
  order,
  onClose,
  onRescheduleDelivery,
}) {
  const shipments = order?.shipments || [];
  const [activePkgIdx, setActivePkgIdx] = useState(0);
  const [rescheduleDate, setRescheduleDate] = useState('Dec 22, 2026 (2:00 PM – 6:00 PM)');
  const [rescheduleSaved, setRescheduleSaved] = useState(false);

  if (!order) return null;
  const activeShipment = shipments[activePkgIdx] || shipments[0];

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Track package for order ${order.id}`}
      onClick={onClose}
    >
      <div className="ao-wl-modal ao-wl-modal--lg" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <div>
            <h3 className="ao-wl-modal-title">Track Package — {order.id}</h3>
            <p className="ao-ord-track-eta">{order.deliveryEstimate}</p>
          </div>
          <button
            type="button"
            className="ao-wl-modal-close"
            aria-label="Close tracking"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <OrderTrackingStepper status={order.status} />

        {shipments.length > 1 && (
          <div className="ao-ord-pkg-tabs" role="tablist" aria-label="Order packages">
            {shipments.map((pkg, idx) => (
              <button
                key={pkg.shipmentId}
                type="button"
                role="tab"
                aria-selected={idx === activePkgIdx}
                className={`ao-order-tab ${
                  idx === activePkgIdx ? 'ao-order-tab--active' : ''
                }`.trim()}
                onClick={() => setActivePkgIdx(idx)}
              >
                {pkg.label}
              </button>
            ))}
          </div>
        )}

        {activeShipment && (
          <div className="ao-ord-track-body">
            <div className="ao-ord-track-grid">
              <div className="ao-detail-item">
                <div className="ao-detail-label">Carrier &amp; Tracking ID</div>
                <div className="ao-detail-value">
                  {activeShipment.carrier} —{' '}
                  <span className="ao-detail-value--mono">
                    {activeShipment.trackingNumber}
                  </span>
                </div>
              </div>
              <div className="ao-detail-item">
                <div className="ao-detail-label">Package Details</div>
                <div className="ao-detail-value">{activeShipment.packageDetails}</div>
              </div>
              <div className="ao-detail-item">
                <div className="ao-detail-label">Shipping Address</div>
                <div className="ao-detail-value">{order.shippingAddress}</div>
              </div>
              <div className="ao-detail-item">
                <div className="ao-detail-label">Delivery Instructions</div>
                <div className="ao-detail-value">
                  {order.deliveryInstructions || 'None provided'}
                </div>
              </div>
            </div>

            {activeShipment.proofOfDelivery && (
              <div className="ao-alert ao-alert--success">
                <span>
                  <strong>Proof of Delivery:</strong> {activeShipment.proofOfDelivery}
                </span>
              </div>
            )}

            {activeShipment.deliveryOtpSupported && order.status === 'Out for Delivery' && (
              <div className="ao-alert ao-alert--info">
                <span>
                  <strong>Delivery OTP Verification Enabled:</strong> Courier will request your delivery verification PIN upon arrival.
                </span>
              </div>
            )}

            {activeShipment.rescheduleSupported &&
              order.status !== 'Delivered' &&
              order.status !== 'Cancelled' && (
                <div className="ao-ord-reschedule-box">
                  <div className="ao-detail-label">Reschedule Delivery Window</div>
                  <div className="ao-ord-reschedule-row">
                    <select
                      className="ao-select"
                      value={rescheduleDate}
                      onChange={(e) => {
                        setRescheduleDate(e.target.value);
                        setRescheduleSaved(false);
                      }}
                    >
                      <option value="Dec 21, 2026 (9:00 AM – 1:00 PM)">
                        Dec 21, 2026 (9:00 AM – 1:00 PM)
                      </option>
                      <option value="Dec 22, 2026 (2:00 PM – 6:00 PM)">
                        Dec 22, 2026 (2:00 PM – 6:00 PM)
                      </option>
                      <option value="Dec 23, 2026 (9:00 AM – 6:00 PM)">
                        Dec 23, 2026 (9:00 AM – 6:00 PM)
                      </option>
                    </select>
                    <button
                      type="button"
                      className="ao-wl-btn-yellow"
                      onClick={() => {
                        onRescheduleDelivery?.(
                          order.id,
                          activeShipment.shipmentId,
                          rescheduleDate
                        );
                        setRescheduleSaved(true);
                      }}
                    >
                      Update Window
                    </button>
                  </div>
                  {rescheduleSaved && (
                    <span className="ao-field-hint" style={{ color: '#007600' }}>
                      Delivery window preference updated to {rescheduleDate}.
                    </span>
                  )}
                </div>
              )}

            <div>
              <h4 className="ao-ord-timeline-title">Shipment History</h4>
              <ul className="ao-ord-timeline">
                {[...(activeShipment.timeline || [])].reverse().map((ev, i) => (
                  <li key={`${ev.status}-${i}`} className="ao-ord-timeline-item">
                    <span className="ao-ord-timeline-dot" aria-hidden="true" />
                    <div>
                      <div className="ao-ord-timeline-status">{ev.status}</div>
                      <div className="ao-ord-timeline-meta">
                        {ev.time} • {ev.location}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <p className="ao-field-hint">
              Note: Live courier GPS coordinates and backend webhook sync require an active courier API + MongoDB backend.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTrackingStepper;
