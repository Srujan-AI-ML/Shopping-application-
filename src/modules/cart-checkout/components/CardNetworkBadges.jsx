import React from 'react';

export function CardNetworkBadge({ networkId, active = true }) {
  const opacity = active ? 1 : 0.35;

  if (networkId === 'visa') {
    return (
      <svg
        width="44"
        height="26"
        viewBox="0 0 44 26"
        fill="none"
        aria-label="Visa"
        style={{ opacity }}
        className="cc-network-svg"
      >
        <rect x="0.5" y="0.5" width="43" height="25" rx="3.5" fill="#FFFFFF" stroke="#D5D9D9" />
        <text
          x="22"
          y="17"
          textAnchor="middle"
          fill="#1A1F71"
          fontSize="11"
          fontWeight="800"
          fontFamily="Arial, sans-serif"
          letterSpacing="0.5"
        >
          VISA
        </text>
      </svg>
    );
  }

  if (networkId === 'mastercard') {
    return (
      <svg
        width="44"
        height="26"
        viewBox="0 0 44 26"
        fill="none"
        aria-label="Mastercard"
        style={{ opacity }}
        className="cc-network-svg"
      >
        <rect x="0.5" y="0.5" width="43" height="25" rx="3.5" fill="#FFFFFF" stroke="#D5D9D9" />
        <circle cx="18" cy="13" r="6.5" fill="#EB001B" />
        <circle cx="26" cy="13" r="6.5" fill="#F79E1B" fillOpacity="0.9" />
      </svg>
    );
  }

  if (networkId === 'rupay') {
    return (
      <svg
        width="48"
        height="26"
        viewBox="0 0 48 26"
        fill="none"
        aria-label="RuPay"
        style={{ opacity }}
        className="cc-network-svg"
      >
        <rect x="0.5" y="0.5" width="47" height="25" rx="3.5" fill="#FFFFFF" stroke="#D5D9D9" />
        <text
          x="21"
          y="16.5"
          textAnchor="middle"
          fill="#094A8F"
          fontSize="9.5"
          fontWeight="800"
          fontFamily="Arial, sans-serif"
        >
          RuPay
        </text>
        <polygon points="39,9 43,13 39,17" fill="#EA6A20" />
        <polygon points="36.5,9 40.5,13 36.5,17" fill="#138808" />
      </svg>
    );
  }

  if (networkId === 'amex') {
    return (
      <svg
        width="44"
        height="26"
        viewBox="0 0 44 26"
        fill="none"
        aria-label="American Express"
        style={{ opacity }}
        className="cc-network-svg"
      >
        <rect x="0.5" y="0.5" width="43" height="25" rx="3.5" fill="#006FCF" stroke="#005BB5" />
        <text
          x="22"
          y="16.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="8.5"
          fontWeight="800"
          fontFamily="Arial, sans-serif"
          letterSpacing="0.4"
        >
          AMEX
        </text>
      </svg>
    );
  }

  return null;
}

export function UpiAppBadges() {
  const apps = [
    { name: 'GPay', bg: '#FFFFFF', color: '#3C4043', border: '#D5D9D9' },
    { name: 'PhonePe', bg: '#FFFFFF', color: '#5F259F', border: '#D5D9D9' },
    { name: 'Paytm', bg: '#FFFFFF', color: '#002970', border: '#D5D9D9' },
    { name: 'BHIM', bg: '#FFFFFF', color: '#00897B', border: '#D5D9D9' },
  ];

  return (
    <div className="cc-upi-apps-row" aria-label="Supported UPI apps">
      {apps.map((app) => (
        <span
          key={app.name}
          className="cc-upi-app-chip"
          style={{
            backgroundColor: app.bg,
            color: app.color,
            borderColor: app.border,
          }}
        >
          {app.name}
        </span>
      ))}
    </div>
  );
}

export function MockUpiQrSvg() {
  // Crisp deterministic QR-like SVG matrix for Scan & Pay preview
  const cells = [
    [1,1,1,1,1,1,1,0,1,0,1,1,0,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,1,0,0,1,0,1,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,1,1,0,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,1,0,0,1,0,1,0,1,1,1,0,1],
    [1,0,1,1,1,0,1,0,0,1,1,0,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,1],
    [0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,0],
    [1,0,1,1,0,1,1,1,0,1,0,1,1,0,1,0,1,1,0,1],
    [0,1,0,1,1,0,0,1,1,0,1,0,0,1,1,1,0,0,1,0],
    [1,1,0,0,1,1,1,0,1,1,0,1,1,0,0,1,0,1,1,0],
    [0,0,1,1,0,0,0,1,0,1,1,0,0,1,0,0,1,0,1,1],
    [0,0,0,0,0,0,0,0,1,0,1,1,0,1,1,0,1,1,0,0],
    [1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,1,0,0,1,1],
    [1,0,0,0,0,0,1,0,1,1,0,1,0,1,0,0,1,1,0,0],
    [1,0,1,1,1,0,1,0,0,0,1,1,1,0,1,0,1,0,1,1],
    [1,0,1,1,1,0,1,0,1,0,1,0,0,1,0,1,0,1,0,0],
    [1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,1,1,0,1,0],
    [1,0,0,0,0,0,1,0,0,1,0,0,1,1,0,0,1,0,1,1],
    [1,1,1,1,1,1,1,0,1,0,1,1,0,0,1,1,0,1,0,1],
  ];

  return (
    <svg
      width="148"
      height="148"
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label="UPI Scan and Pay QR Code"
      className="cc-qr-svg"
    >
      <rect width="120" height="120" rx="6" fill="#FFFFFF" />
      <g transform="translate(10,10)">
        {cells.map((row, rIdx) =>
          row.map((val, cIdx) =>
            val ? (
              <rect
                key={`${rIdx}-${cIdx}`}
                x={cIdx * 5}
                y={rIdx * 5}
                width="4.6"
                height="4.6"
                fill="#0F1111"
                rx="0.4"
              />
            ) : null
          )
        )}
      </g>
    </svg>
  );
}

export function LockIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

export function CheckCircleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export function AlertCircleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

export function CartIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}

export function PrinterIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="8" />
    </svg>
  );
}

export function CloseIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
