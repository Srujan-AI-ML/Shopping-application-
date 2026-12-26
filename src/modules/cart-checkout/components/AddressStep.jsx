import React, { useEffect, useRef, useState } from 'react';
import {
  INDIAN_STATES_AND_UTS,
  lookupIndianPincode,
  validateIndianPhone,
  validateIndianPincode,
} from '../utils/indianStates.js';

const EMPTY_FORM = {
  id: '',
  fullName: '',
  phone: '',
  pincode: '',
  flat: '',
  area: '',
  landmark: '',
  city: '',
  state: '',
  addressType: 'Home',
  isDefault: false,
};

export function AddressStep({
  addresses,
  selectedAddressId,
  isExpanded,
  onSelectAddress,
  onSaveAddress,
  onDeleteAddress,
  onSetDefaultAddress,
  onConfirmAddress,
  onExpandStep,
}) {
  const [formMode, setFormMode] = useState(null); // null | 'add' | 'edit'
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [pincodeStatus, setPincodeStatus] = useState({
    loading: false,
    message: '',
    isError: false,
  });

  const abortRef = useRef(null);
  const selectedAddress =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0] || null;

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const openAddForm = () => {
    setFormData({ ...EMPTY_FORM, isDefault: addresses.length === 0 });
    setErrors({});
    setPincodeStatus({ loading: false, message: '', isError: false });
    setFormMode('add');
  };

  const openEditForm = (addr) => {
    setFormData({ ...EMPTY_FORM, ...addr });
    setErrors({});
    setPincodeStatus({ loading: false, message: '', isError: false });
    setFormMode('edit');
  };

  const closeForm = () => {
    if (abortRef.current) abortRef.current.abort();
    setFormMode(null);
    setErrors({});
    setPincodeStatus({ loading: false, message: '', isError: false });
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handlePincodeChange = async (rawValue) => {
    const digits = rawValue.replace(/\D/g, '').slice(0, 6);
    handleFieldChange('pincode', digits);

    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }

    if (digits.length < 6) {
      setPincodeStatus({ loading: false, message: '', isError: false });
      return;
    }

    const pinErr = validateIndianPincode(digits);
    if (pinErr) {
      setErrors((prev) => ({ ...prev, pincode: pinErr }));
      setPincodeStatus({ loading: false, message: '', isError: false });
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setPincodeStatus({
      loading: true,
      message: 'Fetching city & state from India Post...',
      isError: false,
    });

    const result = await lookupIndianPincode(digits, controller.signal);
    if (result.aborted) return;

    if (result.found) {
      setFormData((prev) => ({
        ...prev,
        city: result.city || prev.city,
        state: result.state || prev.state,
      }));
      setErrors((prev) => ({
        ...prev,
        city: '',
        state: '',
      }));
      setPincodeStatus({
        loading: false,
        message: `Auto-detected: ${result.city}, ${result.state}`,
        isError: false,
      });
    } else {
      setPincodeStatus({
        loading: false,
        message: result.error || 'Could not auto-detect. Enter City & State manually.',
        isError: true,
      });
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }
    const phoneErr = validateIndianPhone(formData.phone);
    if (phoneErr) nextErrors.phone = phoneErr;

    const pinErr = validateIndianPincode(formData.pincode);
    if (pinErr) nextErrors.pincode = pinErr;

    if (!formData.flat.trim()) {
      nextErrors.flat = 'Flat, House no., Building, or Apartment is required.';
    }
    if (!formData.area.trim()) {
      nextErrors.area = 'Area, Street, Sector, or Village is required.';
    }
    if (!formData.city.trim()) {
      nextErrors.city = 'Town / City is required.';
    }
    if (!formData.state) {
      nextErrors.state = 'Please select a State / Union Territory.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const cleaned = {
      ...formData,
      id: formMode === 'edit' && formData.id ? formData.id : `addr-in-${Date.now()}`,
      fullName: formData.fullName.trim(),
      phone: formData.phone.replace(/\D/g, ''),
      pincode: formData.pincode.replace(/\D/g, ''),
      flat: formData.flat.trim(),
      area: formData.area.trim(),
      landmark: formData.landmark.trim(),
      city: formData.city.trim(),
    };

    onSaveAddress(cleaned);
    closeForm();
  };

  // Collapsed compact bar when Step 2 is completed
  if (!isExpanded && selectedAddress) {
    return (
      <section className="cc-card cc-step-collapsed" aria-label="Selected Delivery Address">
        <div className="cc-step-collapsed-left">
          <span className="cc-step-num cc-step-num-done">1</span>
          <div>
            <h3 className="cc-step-collapsed-title">Delivering to {selectedAddress.fullName}</h3>
            <p className="cc-step-collapsed-detail">
              {selectedAddress.flat}, {selectedAddress.area}
              {selectedAddress.landmark ? `, ${selectedAddress.landmark}` : ''},{' '}
              {selectedAddress.city}, {selectedAddress.state} –{' '}
              <span className="cc-tabular">{selectedAddress.pincode}</span> ·{' '}
              <span className="cc-tabular">+91 {selectedAddress.phone}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          className="cc-link-btn"
          onClick={onExpandStep}
        >
          Change
        </button>
      </section>
    );
  }

  return (
    <section className="cc-card cc-step-card" aria-label="Delivery Address">
      <div className="cc-step-header">
        <div className="cc-step-header-left">
          <span className="cc-step-num cc-step-num-active">1</span>
          <h2 className="cc-step-title">Select a delivery address</h2>
        </div>
        {!formMode && (
          <button
            type="button"
            className="cc-btn cc-btn-secondary cc-btn-sm"
            onClick={openAddForm}
          >
            + Add a new address
          </button>
        )}
      </div>

      <div className="cc-step-body">
        {!formMode ? (
          <>
            <div className="cc-address-list" role="radiogroup" aria-label="Saved Indian addresses">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                return (
                  <div
                    key={addr.id}
                    className={`cc-address-option ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => onSelectAddress(addr.id)}
                  >
                    <label className="cc-address-radio-row">
                      <input
                        type="radio"
                        name="deliveryAddress"
                        checked={isSelected}
                        onChange={() => onSelectAddress(addr.id)}
                      />
                      <div className="cc-address-content">
                        <div className="cc-address-name-row">
                          <strong>{addr.fullName}</strong>
                          <span className="cc-badge-neutral">{addr.addressType}</span>
                          {addr.isDefault && (
                            <span className="cc-badge-default">Default</span>
                          )}
                        </div>
                        <p className="cc-address-lines">
                          {addr.flat}, {addr.area}
                          {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city},{' '}
                          {addr.state} – <span className="cc-tabular">{addr.pincode}</span>
                        </p>
                        <p className="cc-address-phone cc-tabular">
                          Phone number: +91 {addr.phone}
                        </p>
                        <div
                          className="cc-address-actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="cc-link-btn cc-text-xs"
                            onClick={() => openEditForm(addr)}
                          >
                            Edit address
                          </button>
                          {!addr.isDefault && (
                            <>
                              <span className="cc-action-divider">|</span>
                              <button
                                type="button"
                                className="cc-link-btn cc-text-xs"
                                onClick={() => onSetDefaultAddress(addr.id)}
                              >
                                Set as default
                              </button>
                            </>
                          )}
                          {addresses.length > 1 && (
                            <>
                              <span className="cc-action-divider">|</span>
                              <button
                                type="button"
                                className="cc-link-btn cc-text-xs cc-text-danger"
                                onClick={() => onDeleteAddress(addr.id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </label>
                  </div>
                );
              })}
            </div>

            <div className="cc-step-footer">
              <button
                type="button"
                className="cc-btn cc-btn-primary"
                disabled={!selectedAddress}
                onClick={() => selectedAddress && onConfirmAddress(selectedAddress)}
              >
                Deliver to this address
              </button>
            </div>
          </>
        ) : (
          <form className="cc-address-form" onSubmit={handleSubmitForm} noValidate>
            <div className="cc-form-header-row">
              <h3>{formMode === 'edit' ? 'Edit delivery address' : 'Add a new Indian address'}</h3>
              <button type="button" className="cc-link-btn" onClick={closeForm}>
                Cancel
              </button>
            </div>

            <div className="cc-form-grid">
              <div className="cc-field cc-field-full">
                <label htmlFor="cc-addr-name">Full name (First and Last name) *</label>
                <input
                  id="cc-addr-name"
                  type="text"
                  className={`cc-input ${errors.fullName ? 'is-error' : ''}`}
                  value={formData.fullName}
                  onChange={(e) => handleFieldChange('fullName', e.target.value)}
                  placeholder="e.g., Aarav Sharma"
                />
                {errors.fullName && <p className="cc-field-error">{errors.fullName}</p>}
              </div>

              <div className="cc-field">
                <label htmlFor="cc-addr-phone">Mobile number *</label>
                <div className={`cc-input-prefix-group ${errors.phone ? 'is-error' : ''}`}>
                  <span className="cc-input-prefix cc-tabular">+91</span>
                  <input
                    id="cc-addr-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="cc-input-inner cc-tabular"
                    value={formData.phone}
                    onChange={(e) =>
                      handleFieldChange('phone', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    placeholder="10-digit mobile number"
                  />
                </div>
                {errors.phone ? (
                  <p className="cc-field-error">{errors.phone}</p>
                ) : (
                  <p className="cc-field-hint">May be used to assist delivery</p>
                )}
              </div>

              <div className="cc-field">
                <label htmlFor="cc-addr-pincode">PIN Code *</label>
                <div className="cc-pincode-wrap">
                  <input
                    id="cc-addr-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    className={`cc-input cc-tabular ${errors.pincode ? 'is-error' : ''}`}
                    value={formData.pincode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    placeholder="6 digits [0-9] PIN code"
                  />
                  {pincodeStatus.loading && (
                    <span className="cc-inline-spinner" aria-label="Looking up pincode" />
                  )}
                </div>
                {errors.pincode && <p className="cc-field-error">{errors.pincode}</p>}
                {!errors.pincode && pincodeStatus.message && (
                  <p
                    className={`cc-field-hint ${
                      pincodeStatus.isError ? 'cc-text-warning' : 'cc-text-success'
                    }`}
                  >
                    {pincodeStatus.message}
                  </p>
                )}
              </div>

              <div className="cc-field cc-field-full">
                <label htmlFor="cc-addr-flat">
                  Flat, House no., Building, Company, Apartment *
                </label>
                <input
                  id="cc-addr-flat"
                  type="text"
                  className={`cc-input ${errors.flat ? 'is-error' : ''}`}
                  value={formData.flat}
                  onChange={(e) => handleFieldChange('flat', e.target.value)}
                  placeholder="e.g., Flat 402, Sri Sai Residency"
                />
                {errors.flat && <p className="cc-field-error">{errors.flat}</p>}
              </div>

              <div className="cc-field cc-field-full">
                <label htmlFor="cc-addr-area">Area, Street, Sector, Village *</label>
                <input
                  id="cc-addr-area"
                  type="text"
                  className={`cc-input ${errors.area ? 'is-error' : ''}`}
                  value={formData.area}
                  onChange={(e) => handleFieldChange('area', e.target.value)}
                  placeholder="e.g., Madhapur, HITEC City Road"
                />
                {errors.area && <p className="cc-field-error">{errors.area}</p>}
              </div>

              <div className="cc-field cc-field-full">
                <label htmlFor="cc-addr-landmark">Landmark (optional)</label>
                <input
                  id="cc-addr-landmark"
                  type="text"
                  className="cc-input"
                  value={formData.landmark}
                  onChange={(e) => handleFieldChange('landmark', e.target.value)}
                  placeholder="e.g., Near Apollo Hospital"
                />
              </div>

              <div className="cc-field">
                <label htmlFor="cc-addr-city">Town / City *</label>
                <input
                  id="cc-addr-city"
                  type="text"
                  className={`cc-input ${errors.city ? 'is-error' : ''}`}
                  value={formData.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  placeholder="e.g., Hyderabad"
                />
                {errors.city && <p className="cc-field-error">{errors.city}</p>}
              </div>

              <div className="cc-field">
                <label htmlFor="cc-addr-state">State / Union Territory *</label>
                <select
                  id="cc-addr-state"
                  className={`cc-input ${errors.state ? 'is-error' : ''}`}
                  value={formData.state}
                  onChange={(e) => handleFieldChange('state', e.target.value)}
                >
                  <option value="">Choose a state</option>
                  {INDIAN_STATES_AND_UTS.map((stateName) => (
                    <option key={stateName} value={stateName}>
                      {stateName}
                    </option>
                  ))}
                </select>
                {errors.state && <p className="cc-field-error">{errors.state}</p>}
              </div>

              <div className="cc-field cc-field-full">
                <span className="cc-field-label">Address Type</span>
                <div className="cc-addr-type-grid">
                  <label
                    className={`cc-addr-type-pill ${
                      formData.addressType === 'Home' ? 'is-selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressType"
                      checked={formData.addressType === 'Home'}
                      onChange={() => handleFieldChange('addressType', 'Home')}
                    />
                    <span>Home (7 am – 9 pm delivery)</span>
                  </label>
                  <label
                    className={`cc-addr-type-pill ${
                      formData.addressType === 'Office' ? 'is-selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressType"
                      checked={formData.addressType === 'Office'}
                      onChange={() => handleFieldChange('addressType', 'Office')}
                    />
                    <span>Office / Commercial (10 am – 6 pm delivery)</span>
                  </label>
                </div>
              </div>

              <div className="cc-field cc-field-full">
                <label className="cc-checkbox-row">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => handleFieldChange('isDefault', e.target.checked)}
                  />
                  <span>Make this my default address</span>
                </label>
              </div>
            </div>

            <div className="cc-form-actions">
              <button type="submit" className="cc-btn cc-btn-primary">
                {formMode === 'edit' ? 'Save changes' : 'Use this address'}
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-secondary"
                onClick={closeForm}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
