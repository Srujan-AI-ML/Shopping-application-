import { ORDER_STEPS } from '../utils/orderData.js';

export function OrderTrackingStepper({ status, stepDetails = {} }) {
  const currentIndex = Math.max(0, ORDER_STEPS.indexOf(status));

  return (
    <div
      className="ao-stepper"
      role="region"
      aria-label={`Order tracking progress: ${status}`}
    >
      <ol className="ao-stepper-list">
        {ORDER_STEPS.map((stepLabel, index) => {
          const isFinalDelivered = status === 'Delivered' && index === ORDER_STEPS.length - 1;
          const isCompleted = index < currentIndex || isFinalDelivered;
          const isCurrent = index === currentIndex && !isFinalDelivered;
          const isConnectorFilled = index < currentIndex;
          const stateLabel = isCompleted
            ? 'Completed'
            : isCurrent
            ? 'Current stage'
            : 'Upcoming';

          return (
            <li
              key={stepLabel}
              className={`ao-step ${isCompleted ? 'ao-step--completed' : ''} ${
                isCurrent ? 'ao-step--current' : ''
              }`.trim()}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <div className="ao-step-track-row">
                <span
                  className={`ao-step-node ${
                    isCompleted
                      ? 'ao-step-node--completed'
                      : isCurrent
                      ? 'ao-step-node--current'
                      : 'ao-step-node--upcoming'
                  }`.trim()}
                  aria-hidden="true"
                >
                  {isCompleted ? '✓' : index + 1}
                </span>

                {index < ORDER_STEPS.length - 1 && (
                  <span
                    className={`ao-step-connector ${
                      isConnectorFilled ? 'ao-step-connector--filled' : ''
                    }`.trim()}
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="ao-step-content">
                <div className="ao-step-label">
                  {stepLabel}
                  <span className="ao-sr-only"> ({stateLabel})</span>
                </div>
                {stepDetails[stepLabel] && (
                  <div className="ao-step-detail">{stepDetails[stepLabel]}</div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default OrderTrackingStepper;
