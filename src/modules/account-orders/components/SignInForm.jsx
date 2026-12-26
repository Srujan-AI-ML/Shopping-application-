import { useState } from 'react';
import { Button } from '../../../shared/components';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { loginAccount } from '../../../shared/utils/api.js';
import { FormField } from './FormField.jsx';
import { GoogleAuthButton } from './GoogleAuthButton.jsx';
import { deriveNameFromEmail, validateSignIn } from '../utils/validation.js';
import {
  DEMO_USER_EMAIL,
  DEMO_USER_ID,
  findRegisteredUserByEmail,
  getRememberedEmail,
  setRememberedEmail,
} from '../utils/accountStorage.js';

export function SignInForm({
  onSwitchToRegister,
  onForgotPassword,
  statusMessage = '',
  onSuccess,
}) {
  const { login } = useStore();
  const initialEmail = getRememberedEmail();

  const [values, setValues] = useState({
    email: initialEmail,
    password: '',
    rememberMe: Boolean(initialEmail),
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    const nextVal =
      field === 'rememberMe' ? event.target.checked : event.target.value;
    const nextValues = { ...values, [field]: nextVal };
    setValues(nextValues);
    setFormError('');

    if (touched[field]) {
      const nextErrors = validateSignIn(nextValues);
      setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
    }
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validateSignIn(values);
    setErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleFillDemo = () => {
    setValues((prev) => ({
      ...prev,
      email: DEMO_USER_EMAIL,
      password: 'DemoUser2026',
    }));
    setErrors({});
    setFormError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateSignIn(values);
    setTouched({ email: true, password: true });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const normalizedEmail = values.email.trim().toLowerCase();
    setSubmitting(true);
    setFormError('');

    try {
      const data = await loginAccount({
        email: normalizedEmail,
        password: values.password,
      });
      setRememberedEmail(values.rememberMe ? normalizedEmail : '');
      login(data.user, data.token);
      onSuccess?.(data.user);
      return;
    } catch (err) {
      if (err?.status) {
        setFormError(err.message);
        return;
      }
      const existingUser = findRegisteredUserByEmail(normalizedEmail);
      if (existingUser) {
        if (existingUser.password !== values.password) {
          setFormError('Incorrect password for this account. Please try again.');
          return;
        }
        setRememberedEmail(values.rememberMe ? normalizedEmail : '');
        login({
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
          phone: existingUser.phone,
          memberSince: existingUser.memberSince,
        });
        onSuccess?.(existingUser);
        return;
      }

      setRememberedEmail(values.rememberMe ? normalizedEmail : '');

      if (normalizedEmail === DEMO_USER_EMAIL) {
        const demoUser = {
          id: DEMO_USER_ID,
          name: 'Alex Morgan',
          email: DEMO_USER_EMAIL,
        };
        login(demoUser);
        onSuccess?.(demoUser);
        return;
      }

      const signedInUser = {
        id: `user-${normalizedEmail.replace(/[^a-z0-9]/g, '').slice(0, 24) || 'guest'}`,
        name: deriveNameFromEmail(normalizedEmail),
        email: normalizedEmail,
      };
      login(signedInUser);
      onSuccess?.(signedInUser);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="ao-form" onSubmit={handleSubmit} noValidate>
      {statusMessage && (
        <div className="ao-alert ao-alert--success" role="status">
          <span>{statusMessage}</span>
        </div>
      )}

      {formError && (
        <div className="ao-alert ao-alert--error" role="alert">
          <span>{formError}</span>
        </div>
      )}

      <FormField
        id="ao-signin-email"
        name="email"
        label="Email Address"
        type="email"
        value={values.email}
        onChange={handleChange('email')}
        onBlur={handleBlur('email')}
        error={touched.email ? errors.email : ''}
        placeholder="alex.morgan@example.com"
        autoComplete="email"
        required
      />

      <FormField
        id="ao-signin-password"
        name="password"
        label="Password"
        labelAction={
          onForgotPassword ? (
            <button
              type="button"
              className="ao-amz-link"
              onClick={() => onForgotPassword(values.email)}
            >
              Forgot Password?
            </button>
          ) : null
        }
        type="password"
        value={values.password}
        onChange={handleChange('password')}
        onBlur={handleBlur('password')}
        error={touched.password ? errors.password : ''}
        placeholder="Enter at least 6 characters"
        autoComplete="current-password"
        required
      />

      <div className="ao-checkbox-row">
        <label className="ao-checkbox-label">
          <input
            type="checkbox"
            className="ao-checkbox"
            checked={values.rememberMe}
            onChange={handleChange('rememberMe')}
          />
          Keep me signed in
        </label>

        {onSwitchToRegister && (
          <button
            type="button"
            className="ao-link-btn"
            style={{ fontSize: 'var(--text-xs)' }}
            onClick={onSwitchToRegister}
          >
            New to Norment? Create account
          </button>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={submitting}
        style={{ width: '100%' }}
      >
        {submitting ? 'Signing In...' : 'Sign In'}
      </Button>

      <GoogleAuthButton
        mode="signin"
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

      <div className="ao-demo-box">
        <span className="ao-demo-text">
          Demo account: <strong>{DEMO_USER_EMAIL}</strong>
        </span>
        <Button type="button" variant="outline" size="sm" onClick={handleFillDemo}>
          Fill Demo Credentials
        </Button>
      </div>
    </form>
  );
}

export default SignInForm;
