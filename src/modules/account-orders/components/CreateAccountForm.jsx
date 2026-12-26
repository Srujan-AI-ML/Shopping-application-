import { useState } from 'react';
import { Button } from '../../../shared/components';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { registerAccount } from '../../../shared/utils/api.js';
import { FormField } from './FormField.jsx';
import { GoogleAuthButton } from './GoogleAuthButton.jsx';
import {
  getPasswordChecks,
  getPasswordStrength,
  validateCreateAccount,
} from '../utils/validation.js';
import {
  DEMO_USER_EMAIL,
  findRegisteredUserByEmail,
  registerUser,
  setRememberedEmail,
} from '../utils/accountStorage.js';

export function CreateAccountForm({ onSwitchToSignIn, onSuccess }) {
  const { login } = useStore();

  const [values, setValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = getPasswordChecks(values.password);
  const strength = getPasswordStrength(values.password);

  const handleChange = (field) => (event) => {
    const nextValues = { ...values, [field]: event.target.value };
    setValues(nextValues);
    setFormError('');

    if (touched[field] || (field === 'password' && touched.confirmPassword)) {
      const nextErrors = validateCreateAccount(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: nextErrors[field] || '',
        ...(field === 'password' && touched.confirmPassword
          ? { confirmPassword: nextErrors.confirmPassword || '' }
          : {}),
      }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateCreateAccount(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateCreateAccount(values);

    const normalizedEmail = values.email.trim().toLowerCase();
    if (
      !validationErrors.email &&
      (normalizedEmail === DEMO_USER_EMAIL || findRegisteredUserByEmail(normalizedEmail))
    ) {
      validationErrors.email =
        normalizedEmail === DEMO_USER_EMAIL
          ? 'This email belongs to the built-in demo account. Please sign in instead.'
          : 'An account with this email already exists. Please sign in instead.';
    }

    setTouched({
      fullName: true,
      email: true,
      phone: true,
      password: true,
      confirmPassword: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setFormError('Please review the highlighted fields before continuing.');
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const data = await registerAccount({
        fullName: values.fullName.trim(),
        email: normalizedEmail,
        phone: values.phone.trim(),
        password: values.password,
      });
      setRememberedEmail(data.user.email);
      login(data.user, data.token);
      onSuccess?.(data.user);
    } catch (err) {
      if (err?.status) {
        setFormError(err.message);
        return;
      }
      const newUser = registerUser(values);
      setRememberedEmail(newUser.email);
      login({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        memberSince: newUser.memberSince,
      });
      onSuccess?.(newUser);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="ao-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="ao-alert ao-alert--error" role="alert">
          <span>{formError}</span>
        </div>
      )}

      <FormField
        id="ao-register-name"
        name="fullName"
        label="Full Name"
        value={values.fullName}
        onChange={handleChange('fullName')}
        onBlur={handleBlur('fullName')}
        error={touched.fullName ? errors.fullName : ''}
        placeholder="Jordan Taylor"
        autoComplete="name"
        required
      />

      <FormField
        id="ao-register-email"
        name="email"
        label="Email Address"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        onBlur={handleBlur('email')}
        error={touched.email ? errors.email : ''}
        placeholder="jordan.taylor@example.com"
        autoComplete="email"
        required
      />

      <FormField
        id="ao-register-phone"
        name="phone"
        label="Phone Number"
        type="tel"
        value={values.phone}
        onChange={handleChange('phone')}
        onBlur={handleBlur('phone')}
        error={touched.phone ? errors.phone : ''}
        placeholder="+1 (555) 234-5678"
        autoComplete="tel"
        optional
      />

      <FormField
        id="ao-register-password"
        name="password"
        label="Password"
        type="password"
        value={values.password}
        onChange={handleChange('password')}
        onBlur={handleBlur('password')}
        error={touched.password ? errors.password : ''}
        placeholder="Minimum 8 characters"
        autoComplete="new-password"
        required
      />

      {values.password.length > 0 && (
        <div className="ao-password-meta" aria-live="polite">
          <div className="ao-strength-row">
            <span>Strength: <strong>{strength.label}</strong></span>
            <div className="ao-strength-bars" aria-hidden="true">
              {[1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  className={`ao-strength-bar ${
                    bar <= strength.level ? `ao-strength-bar--${strength.level}` : ''
                  }`.trim()}
                />
              ))}
            </div>
          </div>
          <ul className="ao-checklist">
            <li
              className={`ao-checklist-item ${
                passwordChecks.minLength ? 'ao-checklist-item--met' : ''
              }`.trim()}
            >
              <span>{passwordChecks.minLength ? '✓' : '•'}</span> At least 8 characters
            </li>
            <li
              className={`ao-checklist-item ${
                passwordChecks.hasLetter ? 'ao-checklist-item--met' : ''
              }`.trim()}
            >
              <span>{passwordChecks.hasLetter ? '✓' : '•'}</span> At least 1 letter (A–Z)
            </li>
            <li
              className={`ao-checklist-item ${
                passwordChecks.hasNumber ? 'ao-checklist-item--met' : ''
              }`.trim()}
            >
              <span>{passwordChecks.hasNumber ? '✓' : '•'}</span> At least 1 number (0–9)
            </li>
          </ul>
        </div>
      )}

      <FormField
        id="ao-register-confirm"
        name="confirmPassword"
        label="Confirm Password"
        type="password"
        value={values.confirmPassword}
        onChange={handleChange('confirmPassword')}
        onBlur={handleBlur('confirmPassword')}
        error={touched.confirmPassword ? errors.confirmPassword : ''}
        placeholder="Re-enter your password"
        autoComplete="new-password"
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={submitting}
        style={{ width: '100%' }}
      >
        {submitting ? 'Creating Account...' : 'Create Account'}
      </Button>

      <GoogleAuthButton
        mode="signup"
        onSuccess={(googleUser, token) => {
          const userPayload = {
            ...googleUser,
            id: googleUser.id || `google-${googleUser.sub}`,
            sub: googleUser.sub,
            name: googleUser.fullName || googleUser.name,
            email: googleUser.email,
            emailVerified: Boolean(googleUser.emailVerified),
            picture: googleUser.picture || googleUser.avatar || '',
            provider: 'google',
          };
          login(userPayload, token);
          onSuccess?.(userPayload);
        }}
      />

      {onSwitchToSignIn && (
        <div className="ao-demo-box" style={{ justifyContent: 'center' }}>
          <span className="ao-demo-text">
            Already have a Norment account?{' '}
            <button type="button" className="ao-link-btn" onClick={onSwitchToSignIn}>
              Sign In
            </button>
          </span>
        </div>
      )}
    </form>
  );
}

export default CreateAccountForm;
