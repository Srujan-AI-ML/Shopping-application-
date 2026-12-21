import React, { useState } from 'react';

function FallbackGraphic({ kind }) {
  switch (kind) {
    case 'headphones':
      return (
        <svg viewBox="0 0 80 80" width="60%" height="60%" aria-hidden="true">
          <path
            d="M16 44v-6a24 24 0 0 1 48 0v6"
            fill="none"
            stroke="#232F3E"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="12" y="42" width="12" height="22" rx="6" fill="#131921" />
          <rect x="56" y="42" width="12" height="22" rx="6" fill="#131921" />
        </svg>
      );
    case 'keyboard':
      return (
        <svg viewBox="0 0 80 80" width="68%" height="68%" aria-hidden="true">
          <rect x="6" y="22" width="68" height="36" rx="5" fill="#232F3E" />
          <g fill="#EAEDED">
            <rect x="12" y="28" width="7" height="6" rx="1.5" />
            <rect x="22" y="28" width="7" height="6" rx="1.5" />
            <rect x="32" y="28" width="7" height="6" rx="1.5" />
            <rect x="42" y="28" width="7" height="6" rx="1.5" />
            <rect x="52" y="28" width="7" height="6" rx="1.5" />
            <rect x="62" y="28" width="6" height="6" rx="1.5" />
            <rect x="12" y="38" width="10" height="6" rx="1.5" />
            <rect x="25" y="38" width="7" height="6" rx="1.5" />
            <rect x="35" y="38" width="7" height="6" rx="1.5" />
            <rect x="45" y="38" width="7" height="6" rx="1.5" />
            <rect x="55" y="38" width="13" height="6" rx="1.5" />
            <rect x="12" y="48" width="12" height="5" rx="1.5" />
            <rect x="27" y="48" width="26" height="5" rx="1.5" fill="#FFD814" />
            <rect x="56" y="48" width="12" height="5" rx="1.5" />
          </g>
        </svg>
      );
    case 'stand':
      return (
        <svg viewBox="0 0 80 80" width="62%" height="62%" aria-hidden="true">
          <path
            d="M14 28 56 44M22 60h40M30 58l14-24"
            fill="none"
            stroke="#37475A"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="44" cy="34" r="3" fill="#007185" />
        </svg>
      );
    case 'hub':
      return (
        <svg viewBox="0 0 80 80" width="64%" height="64%" aria-hidden="true">
          <rect x="18" y="28" width="48" height="24" rx="5" fill="#37475A" />
          <path d="M18 40H8" stroke="#131921" strokeWidth="4" strokeLinecap="round" />
          <rect x="4" y="35" width="7" height="10" rx="2" fill="#007185" />
          <g fill="#FFD814">
            <rect x="26" y="37" width="8" height="6" rx="1" />
            <rect x="38" y="37" width="8" height="6" rx="1" />
            <rect x="50" y="37" width="8" height="6" rx="1" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" width="56%" height="56%" aria-hidden="true">
          <rect x="14" y="20" width="52" height="44" rx="6" fill="#D5D9D9" />
          <path
            d="M28 20v-4a12 12 0 0 1 24 0v4"
            fill="none"
            stroke="#565959"
            strokeWidth="5"
          />
        </svg>
      );
  }
}

export function ProductThumbnail({
  src,
  alt,
  fallbackIcon = 'default',
  size = 'md',
  className = '',
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`cc-thumb cc-thumb--${size} ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="cc-thumb__img"
        />
      ) : (
        <div className="cc-thumb__fallback" role="img" aria-label={alt}>
          <FallbackGraphic kind={fallbackIcon} />
        </div>
      )}
    </div>
  );
}
