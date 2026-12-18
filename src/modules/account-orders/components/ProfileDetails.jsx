import { useEffect, useState } from 'react';
import { Badge, Button, Card } from '../../../shared/components';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { FormField } from './FormField.jsx';
import { validateProfile } from '../utils/validation.js';
import {
  getUserProfile,
  saveUserProfile,
  updateRegisteredUser,
} from '../utils/accountStorage.js';

export function ProfileDetails({ onProfileSaved }) {
  const { user, login } = useStore();
  const [profile, setProfile] = useState(() => getUserProfile(user));
  const [isEditing, setIsEditing] = useState(false);
  const [values, setValues] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: profile.phone || '',
    deliveryNote: profile.deliveryNote || '',
    orderNotifications: Boolean(profile.orderNotifications),
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const loadedProfile = getUserProfile(user);
    setProfile(loadedProfile);
    setIsEditing(false);
    setValues({
      name: user?.name || '',
      email: user?.email || '',
      phone: loadedProfile.phone || user?.phone || '',
      deliveryNote: loadedProfile.deliveryNote || '',
      orderNotifications: Boolean(loadedProfile.orderNotifications),
    });
    setTouched({});
    setErrors({});
  }, [user?.id, user?.name, user?.email, user?.phone]);

  const handleStartEdit = () => {
    setValues({
      name: user?.name || '',
      email: user?.email || '',
      phone: profile.phone || user?.phone || '',
      deliveryNote: profile.deliveryNote || '',
      orderNotifications: Boolean(profile.orderNotifications),
    });
    setTouched({});
    setErrors({});
    setStatusMessage('');
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setTouched({});
    setErrors({});
  };

  const handleChange = (field) => (event) => {
    const nextVal =
      field === 'orderNotifications' ? event.target.checked : event.target.value;
    const nextValues = { ...values, [field]: nextVal };
    setValues(nextValues);

    if (touched[field]) {
      const nextErrors = validateProfile(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateProfile(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateProfile(values);
    setTouched({ name: true, email: true, phone: true });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const updatedProfile = {
      ...profile,
      phone: values.phone.trim(),
      deliveryNote: values.deliveryNote.trim(),
      orderNotifications: values.orderNotifications,
    };

    saveUserProfile(user.id, updatedProfile);
    setProfile(updatedProfile);

    const nextEmail = values.email.trim().toLowerCase();
    const nextName = values.name.trim();
    const nextPhone = values.phone.trim();

    updateRegisteredUser(user.id, {
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
    });

    login({
      ...user,
      name: nextName,
      email: nextEmail,
      phone: nextPhone,
    });

    setIsEditing(false);
    setStatusMessage('Profile details updated successfully.');
    onProfileSaved?.(updatedProfile);
  };

  return (
    <Card padding="var(--space-6)">
      <div className="ao-section-header">
        <div>
          <h3 className="ao-section-title">Profile Details</h3>
          <p className="ao-section-subtitle">
            Manage your personal information and delivery communication preferences.
          </p>
        </div>

        {!isEditing && (
          <Button type="button" variant="outline" size="sm" onClick={handleStartEdit}>
            Edit Profile
          </Button>
        )}
      </div>

      {statusMessage && !isEditing && (
        <div
          className="ao-alert ao-alert--success"
          role="status"
          style={{ marginBottom: 'var(--space-4)' }}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            className="ao-alert-dismiss"
            aria-label="Dismiss notification"
            onClick={() => setStatusMessage('')}
          >
            ✕
          </button>
        </div>
      )}

      {isEditing ? (
        <form className="ao-form" onSubmit={handleSubmit} noValidate>
          <div className="ao-form-grid">
            <FormField
              id="ao-profile-name"
              name="name"
              label="Full Name"
              value={values.name}
              onChange={handleChange('name')}
              onBlur={handleBlur('name')}
              error={touched.name ? errors.name : ''}
              required
            />

            <FormField
              id="ao-profile-email"
              name="email"
              label="Email Address"
              type="email"
              value={values.email}
              onChange={handleChange('email')}
              onBlur={handleBlur('email')}
              error={touched.email ? errors.email : ''}
              required
            />

            <FormField
              id="ao-profile-phone"
              name="phone"
              label="Phone Number"
              type="tel"
              value={values.phone}
              onChange={handleChange('phone')}
              onBlur={handleBlur('phone')}
              error={touched.phone ? errors.phone : ''}
              placeholder="+1 (555) 234-5678"
              optional
            />

            <FormField
              id="ao-profile-note"
              name="deliveryNote"
              label="Default Delivery Preference"
              value={values.deliveryNote}
              onChange={handleChange('deliveryNote')}
              placeholder="e.g., Leave packages at front porch"
              optional
            />

            <div className="ao-field ao-field--full">
              <label className="ao-checkbox-label">
                <input
                  type="checkbox"
                  className="ao-checkbox"
                  checked={values.orderNotifications}
                  onChange={handleChange('orderNotifications')}
                />
                Receive email and SMS updates for order shipments and deliveries
              </label>
            </div>
          </div>

          <div className="ao-form-actions">
            <Button type="button" variant="outline" size="md" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md">
              Save Changes
            </Button>
          </div>
        </form>
      ) : (
        <div className="ao-profile-grid">
          <div className="ao-detail-item">
            <div className="ao-detail-label">Full Name</div>
            <div className="ao-detail-value">{user?.name || '—'}</div>
          </div>

          <div className="ao-detail-item">
            <div className="ao-detail-label">Email Address</div>
            <div className="ao-detail-value">{user?.email || '—'}</div>
          </div>

          <div className="ao-detail-item">
            <div className="ao-detail-label">Phone Number</div>
            <div className="ao-detail-value">
              {profile.phone || user?.phone || 'Not provided'}
            </div>
          </div>

          <div className="ao-detail-item">
            <div className="ao-detail-label">Account ID</div>
            <div className="ao-detail-value ao-detail-value--mono">{user?.id || '—'}</div>
          </div>

          <div className="ao-detail-item">
            <div className="ao-detail-label">Member Since</div>
            <div className="ao-detail-value">{profile.memberSince}</div>
          </div>

          <div className="ao-detail-item">
            <div className="ao-detail-label">Order Notifications</div>
            <div className="ao-detail-value">
              <Badge tone={profile.orderNotifications ? 'success' : 'default'}>
                {profile.orderNotifications ? 'Enabled' : 'Muted'}
              </Badge>
            </div>
          </div>

          <div className="ao-detail-item" style={{ gridColumn: '1 / -1' }}>
            <div className="ao-detail-label">Default Delivery Preference</div>
            <div className="ao-detail-value">
              {profile.deliveryNote || 'No special delivery instructions saved.'}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

export default ProfileDetails;
