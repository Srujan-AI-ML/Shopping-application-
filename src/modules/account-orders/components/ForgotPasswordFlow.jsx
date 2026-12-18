import { useEffect, useState } from 'react';
import { FormField } from './FormField.jsx';
import {
  getStrongPasswordChecks,
  validateEmail,
  validateOtp,
  validatePasswordReset,
} from '../utils/validation.js';
import {
  confirmPasswordReset,
  requestPasswordReset,
  resendResetOtp,
  verifyResetOtp,
} from '../utils/authApi.js';

const OTP_EXPIRY_SECONDS = 300;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;
const MAX_RESENDS = 3;

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ForgotPasswordFlow({
  initialEmail = '',
  onBackToSignIn,
  onResetSuccess,
}) {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState(initialEmail);
  const [emailError, setEmailError] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);

  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpTouched, setOtpTouched] = useState(false);
  const [expirySeconds, setExpirySeconds] = useState(OTP_EXPIRY_SECONDS);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [resendCount, setResendCount] = useState(0);

  const [resetToken, setResetToken] = useState('');
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordTouched, setPasswordTouched] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bannerError, setBannerError] = useState('');
  const [bannerInfo, setBannerInfo] = useState('');

  useEffect(() => {
    if (step !== 'otp' || expirySeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      setExpirySeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, expirySeconds]);

  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleEmailChange = (event) => {
    const val = event.target.value;
    setEmail(val);
    setBannerError('');
    if (emailTouched) {
      setEmailError(validateEmail(val));
    }
  };

  const handleEmailBlur = () => {
    setEmailTouched(true);
    setEmailError(validateEmail(email));
  };

  const handleRequestOtp = async (event) => {
    event.preventDefault();
    const err = validateEmail(email);
    setEmailTouched(true);
    setEmailError(err);
    setBannerError('');
    setBannerInfo('');
    if (err) return;

    setIsSubmitting(true);
    try {
      await requestPasswordReset(email);
      setStep('otp');
      setOtp('');
      setOtpError('');
      setOtpTouched(false);
      setOtpAttempts(0);
      setResendCount(0);
      setExpirySeconds(OTP_EXPIRY_SECONDS);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setBannerInfo(
        'If an account exists for that email address, we have sent a 6-digit verification code.'
      );
    } catch (apiError) {
      setBannerError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(digitsOnly);
    setBannerError('');
    if (otpTouched) {
      setOtpError(validateOtp(digitsOnly));
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setBannerError('');

    if (expirySeconds <= 0) {
      setOtpError('This verification code has expired. Please request a new code.');
      return;
    }

    if (otpAttempts >= MAX_OTP_ATTEMPTS) {
      setBannerError(
        'Maximum verification attempts reached. Please request a new OTP.'
      );
      return;
    }

    const err = validateOtp(otp);
    setOtpTouched(true);
    setOtpError(err);
    if (err) return;

    setIsSubmitting(true);
    try {
      const result = await verifyResetOtp({ email, otp });
      if (!result?.resetToken) {
        throw new Error('Verification succeeded, but no reset token was returned.');
      }
      setResetToken(result.resetToken);
      setBannerInfo('');
      setStep('reset');
    } catch (apiError) {
      setOtpAttempts((prev) => prev + 1);
      setBannerError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSubmitting || resendCount >= MAX_RESENDS) {
      return;
    }
    setBannerError('');
    setIsSubmitting(true);
    try {
      await resendResetOtp(email);
      setResendCount((prev) => prev + 1);
      setOtpAttempts(0);
      setOtp('');
      setOtpError('');
      setExpirySeconds(OTP_EXPIRY_SECONDS);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setBannerInfo(
        'A new 6-digit verification code has been requested if the email is registered.'
      );
    } catch (apiError) {
      setBannerError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordChange = (field) => (event) => {
    const nextValues = { ...passwords, [field]: event.target.value };
    setPasswords(nextValues);
    setBannerError('');

    if (
      passwordTouched[field] ||
      (field === 'newPassword' && passwordTouched.confirmPassword)
    ) {
      const nextErrors = validatePasswordReset(nextValues);
      setPasswordErrors((prev) => ({
        ...prev,
        [field]: nextErrors[field] || '',
        ...(field === 'newPassword' && passwordTouched.confirmPassword
          ? { confirmPassword: nextErrors.confirmPassword || '' }
          : {}),
      }));
    }
  };

  const handlePasswordBlur = (field) => () => {
    setPasswordTouched((prev) => ({ ...prev, [field]: true }));
    const nextErrors = validatePasswordReset(passwords);
    setPasswordErrors((prev) => ({ ...prev, [field]: nextErrors[field] || '' }));
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validatePasswordReset(passwords);
    setPasswordTouched({ newPassword: true, confirmPassword: true });
    setPasswordErrors(validationErrors);
    setBannerError('');

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmPasswordReset({
        resetToken,
        newPassword: passwords.newPassword,
        confirmPassword: passwords.confirmPassword,
      });
      onResetSuccess?.('Password reset successfully.');
    } catch (apiError) {
      setBannerError(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const strongChecks = getStrongPasswordChecks(passwords.newPassword);

  return (
    <div className="ao-forgot-panel" aria-label="Password assistance">
      <div className="ao-forgot-header">
        <h3 className="ao-forgot-title">
          {step === 'email' && 'Password assistance'}
          {step === 'otp' && 'Verification required'}
          {step === 'reset' && 'Create new password'}
        </h3>
        <p className="ao-forgot-subtitle">
          {step === 'email' &&
            'Enter the email address associated with your ShopSphere account.'}
          {step === 'otp' &&
            'Enter the 6-digit verification code sent to your email address.'}
          {step === 'reset' &&
            'Choose a strong new password. All previous sessions will be signed out.'}
        </p>
      </div>

      {bannerInfo && (
        <div className="ao-alert ao-alert--info" role="status">
          <span>{bannerInfo}</span>
        </div>
      )}

      {bannerError && (
        <div className="ao-alert ao-alert--error" role="alert">
          <span>{bannerError}</span>
        </div>
      )}

      {step === 'email' && (
        <form className="ao-form" onSubmit={handleRequestOtp} noValidate>
          <FormField
            id="ao-forgot-email"
            name="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={handleEmailChange}
            onBlur={handleEmailBlur}
            error={emailTouched ? emailError : ''}
            placeholder="name@example.com"
            autoComplete="email"
            required
          />

          <button
            type="submit"
            className="ao-amz-btn-primary ao-forgot-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Sending code...' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form className="ao-form" onSubmit={handleVerifyOtp} noValidate>
          <div className="ao-forgot-timer-row">
            <span
              className={`ao-forgot-timer ${
                expirySeconds <= 0 ? 'ao-forgot-timer--expired' : ''
              }`.trim()}
            >
              {expirySeconds > 0
                ? `Code expires in ${formatTimer(expirySeconds)}`
                : 'Verification code expired'}
            </span>
            <span className="ao-field-hint">
              Attempts: {otpAttempts}/{MAX_OTP_ATTEMPTS}
            </span>
          </div>

          <FormField
            id="ao-forgot-otp"
            name="otp"
            label="6-Digit Verification Code"
            type="text"
            value={otp}
            onChange={handleOtpChange}
            onBlur={() => {
              setOtpTouched(true);
              setOtpError(validateOtp(otp));
            }}
            error={otpTouched ? otpError : ''}
            placeholder="Enter 6-digit OTP"
            autoComplete="one-time-code"
            required
          />

          <button
            type="submit"
            className="ao-amz-btn-primary ao-forgot-submit"
            disabled={isSubmitting || expirySeconds <= 0 || otpAttempts >= MAX_OTP_ATTEMPTS}
          >
            {isSubmitting ? 'Verifying...' : 'Verify OTP'}
          </button>

          <div className="ao-forgot-resend-row">
            <button
              type="button"
              className="ao-amz-link"
              disabled={resendCooldown > 0 || isSubmitting || resendCount >= MAX_RESENDS}
              onClick={handleResendOtp}
            >
              {resendCount >= MAX_RESENDS
                ? 'Resend limit reached'
                : resendCooldown > 0
                ? `Resend OTP in ${resendCooldown}s`
                : 'Resend OTP'}
            </button>
            <button
              type="button"
              className="ao-amz-link"
              onClick={() => {
                setStep('email');
                setBannerError('');
                setBannerInfo('');
              }}
            >
              Change email
            </button>
          </div>
        </form>
      )}

      {step === 'reset' && (
        <form className="ao-form" onSubmit={handleResetSubmit} noValidate>
          <FormField
            id="ao-reset-password"
            name="newPassword"
            label="New Password"
            type="password"
            value={passwords.newPassword}
            onChange={handlePasswordChange('newPassword')}
            onBlur={handlePasswordBlur('newPassword')}
            error={passwordTouched.newPassword ? passwordErrors.newPassword : ''}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            required
          />

          {passwords.newPassword.length > 0 && (
            <div className="ao-password-meta" aria-live="polite">
              <ul className="ao-checklist">
                <li
                  className={`ao-checklist-item ${
                    strongChecks.minLength ? 'ao-checklist-item--met' : ''
                  }`.trim()}
                >
                  <span>{strongChecks.minLength ? '✓' : '•'}</span> At least 8 characters
                </li>
                <li
                  className={`ao-checklist-item ${
                    strongChecks.hasUpper ? 'ao-checklist-item--met' : ''
                  }`.trim()}
                >
                  <span>{strongChecks.hasUpper ? '✓' : '•'}</span> At least 1 uppercase letter
                </li>
                <li
                  className={`ao-checklist-item ${
                    strongChecks.hasLower ? 'ao-checklist-item--met' : ''
                  }`.trim()}
                >
                  <span>{strongChecks.hasLower ? '✓' : '•'}</span> At least 1 lowercase letter
                </li>
                <li
                  className={`ao-checklist-item ${
                    strongChecks.hasNumber ? 'ao-checklist-item--met' : ''
                  }`.trim()}
                >
                  <span>{strongChecks.hasNumber ? '✓' : '•'}</span> At least 1 number
                </li>
                <li
                  className={`ao-checklist-item ${
                    strongChecks.hasSpecial ? 'ao-checklist-item--met' : ''
                  }`.trim()}
                >
                  <span>{strongChecks.hasSpecial ? '✓' : '•'}</span> At least 1 special character
                </li>
              </ul>
            </div>
          )}

          <FormField
            id="ao-reset-confirm"
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            value={passwords.confirmPassword}
            onChange={handlePasswordChange('confirmPassword')}
            onBlur={handlePasswordBlur('confirmPassword')}
            error={
              passwordTouched.confirmPassword ? passwordErrors.confirmPassword : ''
            }
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            required
          />

          <button
            type="submit"
            className="ao-amz-btn-primary ao-forgot-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Updating password...' : 'Save changes and sign in'}
          </button>
        </form>
      )}

      <div className="ao-forgot-footer">
        <button
          type="button"
          className="ao-amz-link"
          onClick={onBackToSignIn}
        >
          Back to Sign In
        </button>
      </div>
    </div>
  );
}

export default ForgotPasswordFlow;
