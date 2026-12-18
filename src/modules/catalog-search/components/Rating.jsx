import React, { useId } from 'react';
import { formatReviewCount } from '../utils/formatting.js';

/**
 * Displays a 5-star rating with full, half, and empty SVG stars,
 * optional numeric rating, and formatted review count.
 */
export function Rating({
  rating = 0,
  reviewCount,
  size = 16,
  showValue = false,
}) {
  const uid = useId();
  const rounded = Math.round((Number(rating) || 0) * 2) / 2;

  return (
    <div className="nrm-rating-wrap">
      <span
        className="nrm-stars"
        aria-label={`${rating} out of 5 stars`}
        title={`${rating} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const isFull = rounded >= starIndex;
          const isHalf = !isFull && rounded >= starIndex - 0.5;
          const gradId = `${uid}-half-${starIndex}`;

          return (
            <svg
              key={starIndex}
              width={size}
              height={size}
              viewBox="0 0 24 24"
              className="nrm-star-svg"
              aria-hidden="true"
            >
              {isHalf && (
                <defs>
                  <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="50%" stopColor="var(--color-rating-star)" />
                    <stop offset="50%" stopColor="var(--color-border-light)" />
                  </linearGradient>
                </defs>
              )}
              <path
                d="M12 2.2l2.92 6.08 6.7.92-4.88 4.68 1.2 6.66L12 17.34l-5.94 3.2 1.2-6.66L2.38 9.2l6.7-.92L12 2.2z"
                fill={
                  isFull
                    ? 'var(--color-rating-star)'
                    : isHalf
                      ? `url(#${gradId})`
                      : 'var(--color-border-light)'
                }
                stroke={
                  isFull || isHalf
                    ? 'var(--color-warning)'
                    : 'var(--color-border)'
                }
                strokeWidth="1"
                strokeLinejoin="round"
              />
            </svg>
          );
        })}
      </span>

      {showValue && (
        <span className="nrm-rating-number">{Number(rating).toFixed(1)}</span>
      )}

      {typeof reviewCount === 'number' && (
        <span className="nrm-review-count">({formatReviewCount(reviewCount)})</span>
      )}
    </div>
  );
}
