import React, { useState } from 'react';
import { validateAddressForm } from '../utils/validation.js';
import { CheckCircleIcon, MapPinIcon, PlusIcon } from './Icons.jsx';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  zip: '',
  label: 'Home',
};

export function AddressStep({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  isExpanded,
  isConfirmed,
  onConfirm,
  onChangeRequest,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});

  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleFieldChange = (field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSaveNewAddress = (e) => {
    e.preventDefault();
    const errors = validateAddressForm(formValues);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const newAddr = {
      id: `addr-${Date.now()}`,
      fullName: formValues.fullName.trim(),
      phone: formValues.phone.trim(),
      street: formValues.street.trim(),
      city: formValues.city.trim(),
      state: formValues.state.trim(),
      zip: formValues.zip.trim(),
      label: formValues.label || 'Other',
      isDefault: false,
    };
    onAddAddress(newAddr);
    setFormValues(EMPTY_FORM);
    setFormErrors({});
    setShowAddForm(false);
  };

  if (!isExpanded) {
    return (
      <section className="cc-card cc-step cc-step--collapsed" aria-label="Step 1: Shipping address">
        <div className="cc-step__summary-grid">
          <div className="cc-step__summary-num">
            {isConfirmed ? (
              <CheckCircleIcon size={20} className="cc-step__check-icon" />
            ) : (
              '1'
            )}
          </div>
          <div className="cc-step__summary-label">Shipping address</div>
          <div className="cc-step__summary-value">
            {selectedAddress ? (
              <>
                <p className="cc-step__strong">{selectedAddress.fullName}</p>
                <p>{selectedAddress.street}</p>
                <p>
                  {selectedAddress.city}, {selectedAddress.state}{' '}
                  {selectedAddress.zip}
                </p>
                <p className="cc-text-muted">Phone: {selectedAddress.phone}</p>
              </>
            ) : (
              <p>No address selected</p>
            )}
          </div>
          <div className="cc-step__summary-action">
            <button
              type="button"
              className="cc-link-btn"
              onClick={onChangeRequest}
            >
              Change
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="cc-card cc-step cc-step--active"
      aria-labelledby="cc-step-1-heading"
    >
      <div className="cc-step__header">
        <span className="cc-step__num">1</span>
        <h2 id="cc-step-1-heading" className="cc-step__title">
          Select a shipping address
        </h2>
      </div>

      <div className="cc-step__body">
        <h3 className="cc-subhead">Your saved addresses</h3>

        <div className="cc-radio-list" role="radiogroup" aria-label="Saved shipping addresses">
          {addresses.map((addr) => {
            const active = addr.id === selectedAddress?.id;
            return (
              <label
                key={addr.id}
                className={`cc-option-card ${active ? 'cc-option-card--selected' : ''}`}
              >
                <input
                  type="radio"
                  name="shippingAddress"
                  className="cc-radio"
                  checked={active}
                  onChange={() => onSelectAddress(addr.id)}
                />
                <div className="cc-option-card__content">
                  <div className="cc-option-card__title-row">
                    <strong>{addr.fullName}</strong>
                    {addr.label && (
                      <span className="cc-mini-tag">{addr.label}</span>
                    )}
                    {addr.isDefault && (
                      <span className="cc-mini-tag cc-mini-tag--muted">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="cc-option-card__desc">
                    {addr.street}, {addr.city}, {addr.state} {addr.zip}
                  </p>
                  <p className="cc-option-card__meta">Phone: {addr.phone}</p>
                </div>
              </label>
            );
          })}
        </div>

        <div className="cc-add-addr-wrap">
          <button
            type="button"
            className="cc-link-btn cc-add-addr-toggle"
            onClick={() => setShowAddForm((prev) => !prev)}
            aria-expanded={showAddForm}
          >
            <PlusIcon size={15} />
            <span>{showAddForm ? 'Cancel new address' : 'Add a new address'}</span>
          </button>

          {showAddForm && (
            <form
              className="cc-inline-form"
              onSubmit={handleSaveNewAddress}
              noValidate
            >
              <div className="cc-inline-form__title">
                <MapPinIcon size={16} />
                <span>Add a new delivery address</span>
              </div>

              <div className="cc-form-grid">
                <div className="cc-field cc-field--full">
                  <label htmlFor="cc-addr-name" className="cc-label">
                    Full name (First and Last name)
                  </label>
                  <input
                    id="cc-addr-name"
                    type="text"
                    className={`cc-input ${formErrors.fullName ? 'cc-input--error' : ''}`}
                    placeholder="e.g., Jordan Rivera"
                    value={formValues.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  />
                  {formErrors.fullName && (
                    <span className="cc-field-error">{formErrors.fullName}</span>
                  )}
                </div>

                <div className="cc-field">
                  <label htmlFor="cc-addr-phone" className="cc-label">
                    Phone number
                  </label>
                  <input
                    id="cc-addr-phone"
                    type="tel"
                    className={`cc-input ${formErrors.phone ? 'cc-input--error' : ''}`}
                    placeholder="(415) 555-0199"
                    value={formValues.phone}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                  />
                  {formErrors.phone && (
                    <span className="cc-field-error">{formErrors.phone}</span>
                  )}
                </div>

                <div className="cc-field">
                  <label htmlFor="cc-addr-label" className="cc-label">
                    Address label
                  </label>
                  <select
                    id="cc-addr-label"
                    className="cc-input"
                    value={formValues.label}
                    onChange={(e) => handleFieldChange('label', e.target.value)}
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="cc-field cc-field--full">
                  <label htmlFor="cc-addr-street" className="cc-label">
                    Street address
                  </label>
                  <input
                    id="cc-addr-street"
                    type="text"
                    className={`cc-input ${formErrors.street ? 'cc-input--error' : ''}`}
                    placeholder="Street address, apartment, suite, unit, floor"
                    value={formValues.street}
                    onChange={(e) => handleFieldChange('street', e.target.value)}
                  />
                  {formErrors.street && (
                    <span className="cc-field-error">{formErrors.street}</span>
                  )}
                </div>

                <div className="cc-field">
                  <label htmlFor="cc-addr-city" className="cc-label">
                    City
                  </label>
                  <input
                    id="cc-addr-city"
                    type="text"
                    className={`cc-input ${formErrors.city ? 'cc-input--error' : ''}`}
                    placeholder="San Francisco"
                    value={formValues.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                  />
                  {formErrors.city && (
                    <span className="cc-field-error">{formErrors.city}</span>
                  )}
                </div>

                <div className="cc-field">
                  <label htmlFor="cc-addr-state" className="cc-label">
                    State / Province
                  </label>
                  <input
                    id="cc-addr-state"
                    type="text"
                    className={`cc-input ${formErrors.state ? 'cc-input--error' : ''}`}
                    placeholder="CA"
                    value={formValues.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                  />
                  {formErrors.state && (
                    <span className="cc-field-error">{formErrors.state}</span>
                  )}
                </div>

                <div className="cc-field">
                  <label htmlFor="cc-addr-zip" className="cc-label">
                    PIN / ZIP code
                  </label>
                  <input
                    id="cc-addr-zip"
                    type="text"
                    className={`cc-input ${formErrors.zip ? 'cc-input--error' : ''}`}
                    placeholder="94107"
                    value={formValues.zip}
                    onChange={(e) => handleFieldChange('zip', e.target.value)}
                  />
                  {formErrors.zip && (
                    <span className="cc-field-error">{formErrors.zip}</span>
                  )}
                </div>
              </div>

              <div className="cc-inline-form__actions">
                <button type="submit" className="cc-btn cc-btn--secondary">
                  Save &amp; select address
                </button>
                <button
                  type="button"
                  className="cc-btn cc-btn--outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setFormErrors({});
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      <div className="cc-step__footer">
        <button
          type="button"
          className="cc-btn cc-btn--primary"
          disabled={!selectedAddress}
          onClick={onConfirm}
        >
          Use this address
        </button>
      </div>
    </section>
  );
}
