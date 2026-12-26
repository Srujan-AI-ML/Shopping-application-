import React, { useEffect, useRef, useState } from 'react';
import { SAVED_ADDRESSES } from '../data/navigationData.js';
import { CloseIcon } from './Icons.jsx';

export function DeliveryModal({
  isOpen,
  currentLocation,
  userAddresses = [],
  onClose,
  onSelectLocation,
}) {
  const [postalInput, setPostalInput] = useState(currentLocation.postalCode || '');
  const [cityInput, setCityInput] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    setPostalInput('');
    setCityInput('');
    setError('');
    setTimeout(() => inputRef.current?.focus(), 20);

    const handleKey = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const combinedAddresses = [
    ...userAddresses.map((addr) => ({
      id: addr.id,
      name: addr.fullName || currentLocation.name || 'Member',
      city: addr.city || 'India',
      state: addr.state || '',
      postalCode: addr.pincode || addr.postalCode || '',
      country: 'India',
      label: addr.addressType || addr.label || 'Saved',
    })),
    ...SAVED_ADDRESSES,
  ];

  const handleApplyPin = (event) => {
    event.preventDefault();
    const cleanedPin = postalInput.trim();
    if (!/^[a-zA-Z0-9\s-]{4,10}$/.test(cleanedPin)) {
      setError('Enter a valid 6-digit Indian PIN or ZIP code (e.g. 500081).');
      return;
    }

    const matchedSaved = combinedAddresses.find(
      (addr) => addr.postalCode.toLowerCase() === cleanedPin.toLowerCase()
    );

    const nextLocation = matchedSaved || {
      id: `custom-${cleanedPin}`,
      name: currentLocation.name || 'Member',
      city: cityInput.trim() || 'India',
      state: '',
      postalCode: cleanedPin.toUpperCase(),
      country: 'India',
      label: 'Custom',
    };

    onSelectLocation(nextLocation);
    onClose();
  };

  return (
    <div className="hn-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="hn-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hn-delivery-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="hn-modal-header">
          <h3 id="hn-delivery-modal-title" className="hn-modal-title">
            Choose your location
          </h3>
          <button
            type="button"
            className="hn-modal-close"
            aria-label="Close location modal"
            onClick={onClose}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="hn-modal-body">
          <p className="hn-modal-note">
            Delivery options and delivery speeds may vary for different locations.
          </p>

          <div className="hn-addr-list" role="radiogroup" aria-label="Saved addresses">
            {combinedAddresses.map((addr) => {
              const selected =
                addr.postalCode === currentLocation.postalCode &&
                addr.city === currentLocation.city;
              return (
                <button
                  key={addr.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`hn-addr-option${selected ? ' is-selected' : ''}`}
                  onClick={() => {
                    onSelectLocation(addr);
                    onClose();
                  }}
                >
                  <div>
                    <div className="hn-addr-name">
                      {addr.name} — {addr.city} {addr.postalCode}
                    </div>
                    <div className="hn-addr-detail">
                      {addr.state ? `${addr.state}, ` : ''}
                      {addr.country}
                    </div>
                  </div>
                  <span className="hn-addr-tag">{addr.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hn-modal-divider">or enter a PIN / ZIP code</div>

          <form className="hn-pin-form" onSubmit={handleApplyPin}>
            <input
              type="text"
              className="hn-pin-input"
              placeholder="City (optional, e.g. Mumbai)"
              value={cityInput}
              onChange={(event) => setCityInput(event.target.value)}
              aria-label="City name"
            />
            <div className="hn-pin-row">
              <input
                ref={inputRef}
                type="text"
                className="hn-pin-input"
                placeholder="Enter PIN / ZIP code"
                value={postalInput}
                onChange={(event) => {
                  setPostalInput(event.target.value);
                  if (error) setError('');
                }}
                aria-label="PIN or ZIP code"
              />
              <button type="submit" className="hn-pin-apply">
                Apply
              </button>
            </div>
            {error && <p className="hn-pin-error">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}

export default DeliveryModal;
