import { useState } from 'react';
import { products } from '../../../shared/mockData/products.js';
import {
  LIST_PRESETS,
  PERMISSION_OPTIONS,
  PRIVACY_OPTIONS,
  formatWishlistExportText,
  getProductById,
  getUnitPrice,
} from '../utils/wishlistStorage.js';

export function ListSettingsModal({
  mode,
  list,
  canDelete,
  onClose,
  onSave,
  onDelete,
}) {
  const isCreate = mode === 'create';
  const [name, setName] = useState(isCreate ? '' : list?.name || '');
  const [description, setDescription] = useState(
    isCreate ? '' : list?.description || ''
  );
  const [isDefault, setIsDefault] = useState(
    isCreate ? false : Boolean(list?.isDefault)
  );
  const [isGiftList, setIsGiftList] = useState(
    isCreate ? false : Boolean(list?.isGiftList)
  );
  const [recipientName, setRecipientName] = useState(
    isCreate ? '' : list?.recipientName || ''
  );
  const [occasion, setOccasion] = useState(isCreate ? '' : list?.occasion || '');
  const [giftMessage, setGiftMessage] = useState(
    isCreate ? '' : list?.giftMessage || ''
  );
  const [keepPurchasedItems, setKeepPurchasedItems] = useState(
    isCreate ? true : Boolean(list?.keepPurchasedItems)
  );
  const [privacy, setPrivacy] = useState(
    isCreate ? 'Private' : list?.privacy || 'Private'
  );
  const [permission, setPermission] = useState(
    isCreate ? 'View Only' : list?.permission || 'View Only'
  );
  const [notifyPriceDrop, setNotifyPriceDrop] = useState(
    isCreate ? true : Boolean(list?.notifyPriceDrop)
  );
  const [notifyBackInStock, setNotifyBackInStock] = useState(
    isCreate ? true : Boolean(list?.notifyBackInStock)
  );
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a list name.');
      return;
    }
    if (trimmed.length > 40) {
      setError('List name must be 40 characters or fewer.');
      return;
    }
    onSave({
      name: trimmed,
      description: description.trim(),
      isDefault,
      isGiftList,
      recipientName: recipientName.trim(),
      occasion: occasion.trim(),
      giftMessage: giftMessage.trim(),
      keepPurchasedItems,
      privacy,
      permission,
      notifyPriceDrop,
      notifyBackInStock,
    });
  };

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isCreate ? 'Create a new wishlist' : 'Manage list settings'}
      onClick={onClose}
    >
      <div className="ao-wl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">
            {isCreate ? 'Create a new list' : `Manage "${list?.name}"`}
          </h3>
          <button
            type="button"
            className="ao-wl-modal-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <form className="ao-form" onSubmit={handleSubmit} noValidate>
          {isCreate && (
            <div className="ao-wl-presets">
              <span className="ao-field-hint">Quick templates:</span>
              <div className="ao-wl-preset-row">
                {LIST_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="ao-wl-preset-chip"
                    onClick={() => {
                      setName(preset);
                      setError('');
                      if (preset === 'Birthday' || preset === 'Gifts') {
                        setIsGiftList(true);
                        if (preset === 'Birthday') setOccasion('Birthday');
                      }
                    }}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-wl-name">
              List Name
            </label>
            <input
              id="ao-wl-name"
              type="text"
              className={`ao-input ${error ? 'ao-input--error' : ''}`.trim()}
              placeholder="e.g., Electronics, Birthday, Gifts"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
            />
            {error && (
              <span className="ao-field-error" role="alert">
                {error}
              </span>
            )}
          </div>

          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-wl-desc">
              Description <span className="ao-label-optional">(Optional)</span>
            </label>
            <input
              id="ao-wl-desc"
              type="text"
              className="ao-input"
              placeholder="Notes about this list..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="ao-form-grid">
            <div className="ao-field">
              <label className="ao-label" htmlFor="ao-wl-privacy">
                Privacy Preference (Local)
              </label>
              <select
                id="ao-wl-privacy"
                className="ao-select"
                value={privacy}
                onChange={(e) => setPrivacy(e.target.value)}
              >
                {PRIVACY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="ao-field">
              <label className="ao-label" htmlFor="ao-wl-perm">
                Access Preference
              </label>
              <select
                id="ao-wl-perm"
                className="ao-select"
                value={permission}
                onChange={(e) => setPermission(e.target.value)}
              >
                {PERMISSION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ao-wl-checkbox-stack">
            <label className="ao-checkbox-label">
              <input
                type="checkbox"
                className="ao-checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
              />
              Set as default wishlist
            </label>

            <label className="ao-checkbox-label">
              <input
                type="checkbox"
                className="ao-checkbox"
                checked={isGiftList}
                onChange={(e) => setIsGiftList(e.target.checked)}
              />
              This is a dedicated Gift List
            </label>

            <label className="ao-checkbox-label">
              <input
                type="checkbox"
                className="ao-checkbox"
                checked={notifyPriceDrop}
                onChange={(e) => setNotifyPriceDrop(e.target.checked)}
              />
              Show in-app price drop alerts
            </label>

            <label className="ao-checkbox-label">
              <input
                type="checkbox"
                className="ao-checkbox"
                checked={notifyBackInStock}
                onChange={(e) => setNotifyBackInStock(e.target.checked)}
              />
              Show in-app back-in-stock alerts
            </label>
          </div>

          {isGiftList && (
            <div className="ao-wl-gift-box">
              <div className="ao-form-grid">
                <div className="ao-field">
                  <label className="ao-label" htmlFor="ao-wl-recipient">
                    Recipient Name
                  </label>
                  <input
                    id="ao-wl-recipient"
                    type="text"
                    className="ao-input"
                    placeholder="e.g., Sam Morgan"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                </div>
                <div className="ao-field">
                  <label className="ao-label" htmlFor="ao-wl-occasion">
                    Occasion / Birthday
                  </label>
                  <input
                    id="ao-wl-occasion"
                    type="text"
                    className="ao-input"
                    placeholder="e.g., Birthday, Anniversary"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                  />
                </div>
              </div>

              <div className="ao-field">
                <label className="ao-label" htmlFor="ao-wl-gift-msg">
                  Gift Message
                </label>
                <input
                  id="ao-wl-gift-msg"
                  type="text"
                  className="ao-input"
                  placeholder="Optional gift note..."
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                />
              </div>

              <label className="ao-checkbox-label">
                <input
                  type="checkbox"
                  className="ao-checkbox"
                  checked={keepPurchasedItems}
                  onChange={(e) => setKeepPurchasedItems(e.target.checked)}
                />
                Keep purchased items visible in this gift list
              </label>
            </div>
          )}

          {!isCreate && canDelete && (
            <div className="ao-wl-danger-zone">
              {confirmDelete ? (
                <div className="ao-delete-confirm">
                  <span>Delete &ldquo;{list.name}&rdquo; and all its items?</span>
                  <div className="ao-delete-confirm-btns">
                    <button
                      type="button"
                      className="ao-amz-btn-secondary ao-amz-btn-xs"
                      onClick={() => setConfirmDelete(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="ao-amz-btn-danger ao-amz-btn-xs"
                      onClick={() => onDelete(list.id)}
                    >
                      Confirm Delete List
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="ao-wl-link-danger"
                  onClick={() => setConfirmDelete(true)}
                >
                  Delete this wishlist
                </button>
              )}
            </div>
          )}

          <div className="ao-form-actions">
            <button
              type="button"
              className="ao-amz-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="ao-wl-btn-yellow">
              {isCreate ? 'Create List' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ShareListModal({ list, onClose, onUpdateSettings }) {
  const [copied, setCopied] = useState(false);
  const summaryText = formatWishlistExportText(list);

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadExport = () => {
    const blob = new Blob([summaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${list.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-wishlist.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const encodedBody = encodeURIComponent(summaryText);
  const encodedSubject = encodeURIComponent(`ShopSphere Wishlist: ${list.name}`);

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Share wishlist"
      onClick={onClose}
    >
      <div className="ao-wl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">Share &ldquo;{list.name}&rdquo;</h3>
          <button
            type="button"
            className="ao-wl-modal-close"
            aria-label="Close share modal"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <p className="ao-field-hint" style={{ margin: 0 }}>
          Local preferences are saved in your browser. Remote multi-user collaboration requires a backend server, so sharing exports your formatted list summary directly.
        </p>

        <div className="ao-form-grid" style={{ marginTop: '12px' }}>
          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-share-privacy">
              Visibility
            </label>
            <select
              id="ao-share-privacy"
              className="ao-select"
              value={list.privacy}
              onChange={(e) => onUpdateSettings({ privacy: e.target.value })}
            >
              {PRIVACY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          <div className="ao-field">
            <label className="ao-label" htmlFor="ao-share-perm">
              Permission Setting
            </label>
            <select
              id="ao-share-perm"
              className="ao-select"
              value={list.permission}
              onChange={(e) => onUpdateSettings({ permission: e.target.value })}
            >
              {PERMISSION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="ao-wl-share-preview">
          <pre className="ao-wl-share-pre">{summaryText}</pre>
        </div>

        <div className="ao-wl-share-actions">
          <button
            type="button"
            className="ao-wl-btn-yellow"
            onClick={handleCopySummary}
          >
            {copied ? 'Copied Summary ✓' : 'Copy Summary'}
          </button>
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={handleDownloadExport}
          >
            Export (.txt)
          </button>
          <a
            className="ao-amz-btn-secondary ao-wl-share-link"
            href={`https://wa.me/?text=${encodedBody}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          <a
            className="ao-amz-btn-secondary ao-wl-share-link"
            href={`mailto:?subject=${encodedSubject}&body=${encodedBody}`}
          >
            Email
          </a>
        </div>
      </div>
    </div>
  );
}

export function CompareProductsModal({ items, onClose, onAddToCart, onAddAlternative }) {
  const resolved = items
    .map((item) => ({ item, product: getProductById(item.productId) }))
    .filter((entry) => entry.product);

  const hasDiff = (getter) => {
    const vals = new Set(resolved.map((r) => String(getter(r))));
    return vals.size > 1;
  };

  const comparedIds = new Set(resolved.map((r) => r.product.id));
  const categories = new Set(resolved.map((r) => r.product.category));
  const alternatives = products
    .filter((p) => !comparedIds.has(p.id) && categories.has(p.category))
    .slice(0, 3);

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Compare wishlist products"
      onClick={onClose}
    >
      <div className="ao-wl-modal ao-wl-modal--xl" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">
            Side-by-Side Comparison ({resolved.length} items)
          </h3>
          <button
            type="button"
            className="ao-wl-modal-close"
            aria-label="Close comparison"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="ao-wl-compare-scroll">
          <table className="ao-wl-compare-table">
            <thead>
              <tr>
                <th>Attribute</th>
                {resolved.map(({ product }) => (
                  <th key={product.id}>
                    <div className="ao-wl-compare-head">
                      <img
                        src={product.images?.[0]}
                        alt={product.title}
                        className="ao-wl-compare-img"
                      />
                      <span className="ao-wl-compare-title">{product.title}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className={hasDiff((r) => getUnitPrice(r.product)) ? 'ao-wl-diff-row' : ''}>
                <td>Current Price</td>
                {resolved.map(({ product }) => (
                  <td key={product.id}>
                    <strong>${getUnitPrice(product).toFixed(2)}</strong>
                  </td>
                ))}
              </tr>
              <tr className={hasDiff((r) => r.product.brand) ? 'ao-wl-diff-row' : ''}>
                <td>Brand</td>
                {resolved.map(({ product }) => (
                  <td key={product.id}>{product.brand}</td>
                ))}
              </tr>
              <tr className={hasDiff((r) => r.product.category) ? 'ao-wl-diff-row' : ''}>
                <td>Category</td>
                {resolved.map(({ product }) => (
                  <td key={product.id}>{product.category}</td>
                ))}
              </tr>
              <tr className={hasDiff((r) => r.product.rating) ? 'ao-wl-diff-row' : ''}>
                <td>Rating &amp; Reviews</td>
                {resolved.map(({ product }) => (
                  <td key={product.id}>
                    ★ {product.rating.toFixed(1)} ({product.reviewCount.toLocaleString()})
                  </td>
                ))}
              </tr>
              <tr className={hasDiff((r) => r.product.stock > 0) ? 'ao-wl-diff-row' : ''}>
                <td>Availability</td>
                {resolved.map(({ product }) => (
                  <td key={product.id}>
                    <span className={product.stock > 0 ? 'ao-wl-stock--in' : 'ao-wl-stock--out'}>
                      {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td>Options / Specs</td>
                {resolved.map(({ product }) => (
                  <td key={product.id}>
                    {(product.variants || [])
                      .map((v) => `${v.label}: ${v.options.join(', ')}`)
                      .join(' • ') || 'Standard'}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Action</td>
                {resolved.map(({ item, product }) => (
                  <td key={product.id}>
                    <button
                      type="button"
                      className="ao-wl-btn-yellow ao-amz-btn-xs"
                      onClick={() => onAddToCart(item, product)}
                    >
                      Add to Cart
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {alternatives.length > 0 && (
          <div className="ao-wl-alt-section">
            <h4 className="ao-wl-alt-title">Suggested Alternatives from Catalogue</h4>
            <div className="ao-wl-alt-grid">
              {alternatives.map((alt) => (
                <div key={alt.id} className="ao-wl-alt-card">
                  <span className="ao-wl-alt-name">{alt.title}</span>
                  <span className="ao-wl-alt-price">
                    ${getUnitPrice(alt).toFixed(2)} • ★ {alt.rating.toFixed(1)}
                  </span>
                  <button
                    type="button"
                    className="ao-amz-btn-secondary ao-amz-btn-xs"
                    onClick={() => onAddAlternative(alt)}
                  >
                    + Save to List
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
