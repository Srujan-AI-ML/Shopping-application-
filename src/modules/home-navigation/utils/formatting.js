const CURRENCY_CONFIG = {
  INR: { locale: 'en-IN', currency: 'INR', rate: 1, symbol: '₹' },
  USD: { locale: 'en-US', currency: 'USD', rate: 1 / 84, symbol: '$' },
};

export function formatCurrency(amount, currencyCode = 'INR') {
  const cfg = CURRENCY_CONFIG[currencyCode] || CURRENCY_CONFIG.INR;
  const converted = Number(amount || 0) * cfg.rate;
  try {
    return new Intl.NumberFormat(cfg.locale, {
      style: 'currency',
      currency: cfg.currency,
      minimumFractionDigits: currencyCode === 'USD' ? 2 : 0,
      maximumFractionDigits: currencyCode === 'USD' ? 2 : 0,
    }).format(converted);
  } catch {
    return `${cfg.symbol}${converted.toFixed(currencyCode === 'USD' ? 2 : 0)}`;
  }
}

export function getDiscountPercent(price, discountPrice) {
  if (!price || !discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function formatCompactCount(count) {
  const num = Number(count || 0);
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(num);
}

export function splitHighlightParts(text, query) {
  const source = String(text || '');
  const trimmed = String(query || '').trim();
  if (!trimmed) return [{ text: source, matched: false }];

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'ig');
  const parts = source.split(regex);
  return parts
    .filter((part) => part.length > 0)
    .map((part) => ({
      text: part,
      matched: part.toLowerCase() === trimmed.toLowerCase(),
    }));
}

export function createProductPlaceholder(title, accent = '#232F3E') {
  const label = String(title || 'Norment').slice(0, 22).replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#f3f4f6"/>
        <stop offset="100%" stop-color="#e5e7eb"/>
      </linearGradient>
    </defs>
    <rect width="480" height="360" fill="url(#bg)"/>
    <rect x="165" y="90" width="150" height="120" rx="14" fill="${accent}" opacity="0.14"/>
    <path d="M210 175 L234 142 L254 166 L266 152 L284 175 Z" fill="${accent}" opacity="0.55"/>
    <circle cx="222" cy="126" r="10" fill="${accent}" opacity="0.45"/>
    <text x="240" y="248" text-anchor="middle" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="18" font-weight="600" fill="#232F3E">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
