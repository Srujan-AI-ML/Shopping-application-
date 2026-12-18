import { useState } from 'react';
import { Badge, Button, Card } from '../../../shared/components';
import { FormField } from './FormField.jsx';
import { validateAddress } from '../utils/validation.js';

const ADDRESS_LABELS = ['Home', 'Work', 'Other'];

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United States',
  instructions: '',
  isDefault: false,
};

export function AddressManager({ user, addresses, onAddressesChange }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const sortedAddresses = [...addresses].sort(
    (a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault))
  );

  const openAddForm = () => {
    setEditingId(null);
    setFormValues({
      ...EMPTY_FORM,
      fullName: user?.name || '',
      phone: user?.phone || '',
      isDefault: addresses.length === 0,
    });
    setTouched({});
    setErrors({});
    setConfirmDeleteId(null);
    setIsFormOpen(true);
  };

  const openEditForm = (address) => {
    setEditingId(address.id);
    setFormValues({
      label: address.label || 'Home',
      fullName: address.fullName || '',
      phone: address.phone || '',
      line1: address.line1 || '',
      line2: address.line2 || '',
      city: address.city || '',
      state: address.state || '',
      postalCode: address.postalCode || '',
      country: address.country || 'United States',
      instructions: address.instructions || '',
      isDefault: Boolean(address.isDefault),
    });
    setTouched({});
    setErrors({});
    setConfirmDeleteId(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setTouched({});
    setErrors({});
  };

  const handleFieldChange = (field) => (event) => {
    const nextVal =
      field === 'isDefault' ? event.target.checked : event.target.value;
    const nextValues = { ...formValues, [field]: nextVal };
    setFormValues(nextValues);

    if (touched[field]) {
      const nextErrors = validateAddress(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
    }
  };

  const handleFieldBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateAddress(formValues);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateAddress(formValues);
    setTouched({
      fullName: true,
      phone: true,
      line1: true,
      city: true,
      state: true,
      postalCode: true,
      country: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const sanitized = {
      label: formValues.label || 'Home',
      fullName: formValues.fullName.trim(),
      phone: formValues.phone.trim(),
      line1: formValues.line1.trim(),
      line2: formValues.line2.trim(),
      city: formValues.city.trim(),
      state: formValues.state.trim(),
      postalCode: formValues.postalCode.trim(),
      country: formValues.country.trim(),
      instructions: formValues.instructions.trim(),
      isDefault: Boolean(formValues.isDefault),
    };

    let nextAddresses;
    if (editingId) {
      nextAddresses = addresses.map((addr) => {
        if (addr.id === editingId) {
          return { ...addr, ...sanitized };
        }
        return sanitized.isDefault ? { ...addr, isDefault: false } : addr;
      });
      setStatusMessage(`Updated "${sanitized.label}" address.`);
    } else {
      const shouldBeDefault = sanitized.isDefault || addresses.length === 0;
      const newAddress = {
        ...sanitized,
        id: `addr-${Date.now()}`,
        isDefault: shouldBeDefault,
      };
      nextAddresses = [
        ...(shouldBeDefault
          ? addresses.map((addr) => ({ ...addr, isDefault: false }))
          : addresses),
        newAddress,
      ];
      setStatusMessage(`Added "${newAddress.label}" address.`);
    }

    // Ensure at least one address remains default if addresses exist.
    if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
      nextAddresses = nextAddresses.map((a, idx) =>
        idx === 0 ? { ...a, isDefault: true } : a
      );
    }

    onAddressesChange(nextAddresses);
    closeForm();
  };

  const handleSetDefault = (address) => {
    const nextAddresses = addresses.map((item) => ({
      ...item,
      isDefault: item.id === address.id,
    }));
    onAddressesChange(nextAddresses);
    setConfirmDeleteId(null);
    setStatusMessage(`"${address.label}" set as default shipping address.`);
  };

  const handleConfirmDelete = (address) => {
    const remaining = addresses.filter((item) => item.id !== address.id);
    let nextAddresses = remaining;
    let promotedMsg = '';

    if (address.isDefault && remaining.length > 0) {
      nextAddresses = remaining.map((item, idx) =>
        idx === 0 ? { ...item, isDefault: true } : item
      );
      promotedMsg = ` "${nextAddresses[0].label}" is now your default address.`;
    }

    onAddressesChange(nextAddresses);
    if (editingId === address.id) {
      closeForm();
    }
    setConfirmDeleteId(null);
    setStatusMessage(`Removed "${address.label}" address.${promotedMsg}`);
  };

  return (
    <Card padding="var(--space-6)">
      <div className="ao-section-header">
        <div>
          <h3 className="ao-section-title">Saved Addresses</h3>
          <p className="ao-section-subtitle">
            Add, edit, remove, or set your default shipping address for faster checkout.
          </p>
        </div>

        {!isFormOpen && (
          <Button type="button" variant="primary" size="sm" onClick={openAddForm}>
            + Add New Address
          </Button>
        )}
      </div>

      {statusMessage && (
        <div
          className="ao-alert ao-alert--success"
          role="status"
          style={{ marginBottom: 'var(--space-4)' }}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            className="ao-alert-dismiss"
            aria-label="Dismiss address notification"
            onClick={() => setStatusMessage('')}
          >
            ✕
          </button>
        </div>
      )}

      {isFormOpen && (
        <div className="ao-address-form-panel">
          <h4 className="ao-address-form-title">
            {editingId ? 'Edit Saved Address' : 'Add a New Shipping Address'}
          </h4>

          <form className="ao-form" onSubmit={handleSubmit} noValidate>
            <div className="ao-form-grid">
              <div className="ao-field">
                <label className="ao-label" htmlFor="ao-addr-label">
                  Address Label
                </label>
                <select
                  id="ao-addr-label"
                  className="ao-select"
                  value={formValues.label}
                  onChange={handleFieldChange('label')}
                >
                  {ADDRESS_LABELS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <FormField
                id="ao-addr-fullname"
                name="fullName"
                label="Recipient Full Name"
                value={formValues.fullName}
                onChange={handleFieldChange('fullName')}
                onBlur={handleFieldBlur('fullName')}
                error={touched.fullName ? errors.fullName : ''}
                placeholder="Alex Morgan"
                required
              />

              <FormField
                id="ao-addr-phone"
                name="phone"
                label="Phone Number"
                type="tel"
                value={formValues.phone}
                onChange={handleFieldChange('phone')}
                onBlur={handleFieldBlur('phone')}
                error={touched.phone ? errors.phone : ''}
                placeholder="+1 (206) 555-0148"
                required
              />

              <FormField
                id="ao-addr-country"
                name="country"
                label="Country"
                value={formValues.country}
                onChange={handleFieldChange('country')}
                onBlur={handleFieldBlur('country')}
                error={touched.country ? errors.country : ''}
                placeholder="United States"
                required
              />

              <FormField
                id="ao-addr-line1"
                name="line1"
                label="Street Address"
                value={formValues.line1}
                onChange={handleFieldChange('line1')}
                onBlur={handleFieldBlur('line1')}
                error={touched.line1 ? errors.line1 : ''}
                placeholder="742 Evergreen Terrace"
                className="ao-field--full"
                required
              />

              <FormField
                id="ao-addr-line2"
                name="line2"
                label="Apt, Suite, Building"
                value={formValues.line2}
                onChange={handleFieldChange('line2')}
                placeholder="Apt 4B"
                className="ao-field--full"
                optional
              />

              <FormField
                id="ao-addr-city"
                name="city"
                label="City"
                value={formValues.city}
                onChange={handleFieldChange('city')}
                onBlur={handleFieldBlur('city')}
                error={touched.city ? errors.city : ''}
                placeholder="Seattle"
                required
              />

              <FormField
                id="ao-addr-state"
                name="state"
                label="State / Province"
                value={formValues.state}
                onChange={handleFieldChange('state')}
                onBlur={handleFieldBlur('state')}
                error={touched.state ? errors.state : ''}
                placeholder="WA"
                required
              />

              <FormField
                id="ao-addr-postal"
                name="postalCode"
                label="Postal / ZIP Code"
                value={formValues.postalCode}
                onChange={handleFieldChange('postalCode')}
                onBlur={handleFieldBlur('postalCode')}
                error={touched.postalCode ? errors.postalCode : ''}
                placeholder="98101"
                required
              />

              <FormField
                id="ao-addr-instructions"
                name="instructions"
                label="Delivery Instructions"
                value={formValues.instructions}
                onChange={handleFieldChange('instructions')}
                placeholder="Gate code, drop-off location, etc."
                optional
              />

              <div className="ao-field ao-field--full">
                <label className="ao-checkbox-label">
                  <input
                    type="checkbox"
                    className="ao-checkbox"
                    checked={formValues.isDefault}
                    onChange={handleFieldChange('isDefault')}
                  />
                  Set as default shipping address
                </label>
              </div>
            </div>

            <div className="ao-form-actions">
              <Button type="button" variant="outline" size="md" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                {editingId ? 'Save Address' : 'Add Address'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {sortedAddresses.length === 0 ? (
        <div className="ao-empty-state">
          <h4 className="ao-empty-title">No saved addresses yet</h4>
          <p className="ao-empty-desc">
            Add a shipping address to speed up checkout and manage your delivery destinations.
          </p>
          {!isFormOpen && (
            <Button type="button" variant="primary" size="md" onClick={openAddForm}>
              + Add Your First Address
            </Button>
          )}
        </div>
      ) : (
        <div className="ao-address-grid">
          {sortedAddresses.map((address) => (
            <article
              key={address.id}
              className={`ao-address-card ${
                address.isDefault ? 'ao-address-card--default' : ''
              }`.trim()}
            >
              <div>
                <div className="ao-address-card-header">
                  <div className="ao-address-badges">
                    <Badge tone="default">{address.label}</Badge>
                    {address.isDefault && <Badge tone="success">Default</Badge>}
                  </div>
                </div>

                <h4 className="ao-address-recipient">{address.fullName}</h4>
                <p className="ao-address-lines">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ''}
                  <br />
                  {address.city}, {address.state} {address.postalCode}
                  <br />
                  {address.country}
                  <br />
                  Phone: {address.phone}
                </p>

                {address.instructions && (
                  <p className="ao-address-note">Note: {address.instructions}</p>
                )}
              </div>

              <div className="ao-address-actions">
                {confirmDeleteId === address.id ? (
                  <div className="ao-delete-confirm">
                    <span>Delete this address?</span>
                    <div className="ao-delete-confirm-btns">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        style={{
                          backgroundColor: 'var(--color-danger)',
                          borderColor: 'var(--color-danger)',
                        }}
                        onClick={() => handleConfirmDelete(address)}
                      >
                        Confirm Delete
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditForm(address)}
                    >
                      Edit
                    </Button>

                    {!address.isDefault && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSetDefault(address)}
                      >
                        Set as Default
                      </Button>
                    )}

                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      style={{ color: 'var(--color-danger)', marginLeft: 'auto' }}
                      onClick={() => setConfirmDeleteId(address.id)}
                    >
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}

export default AddressManager;
