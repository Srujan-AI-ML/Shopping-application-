import React, { useCallback, useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/formatters.js';
import { sendVerificationOtp } from '../utils/otpService.js';
import { CloseIcon, LockIcon } from './CardNetworkBadges.jsx';

export function OtpVerificationModal({
  isOpen,
  defaultEmail,
  orderTotal,
  paymentInfo,
  onClose,
  onPaymentSuccess,
  onPaymentFailure,
}) {
  const [email, setEmail] = useState(defaultEmail || 'customer@example.com');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [deliveryMode, setDeliveryMode] = useState('demo'); // 'emailjs' | 'demo'
  const [sendingOtp, setSendingOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [errorMsg, setErrorMsg] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [simulateDecline, setSimulateDecline] = useState(false);

  const inputRefs = useRef([]);
  const timerRef = useRef(null);

  const dispatchOtp = useCallback(
    async (targetEmail) => {
      setSendingOtp(true);
      setErrorMsg('');
      const result = await sendVerificationOtp({
        toEmail: targetEmail,
        orderTotalFormatted: formatINR(orderTotal),
      });
      setGeneratedOtp(result.otpCode);
      setDeliveryMode(result.mode);
      setSendingOtp(false);
      setResendTimer(30);
    },
    [orderTotal]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const initialEmail = defaultEmail || 'customer@example.com';
    setEmail(initialEmail);
    setOtpDigits(['', '', '', '', '', '']);
    setErrorMsg('');
    setIsProcessing(false);
    setSimulateDecline(false);
    dispatchOtp(initialEmail);
    return undefined;
  }, [isOpen, defaultEmail, dispatchOtp]);

  useEffect(() => {
    if (!isOpen || resendTimer <= 0) return undefined;
    timerRef.current = window.setTimeout(() => {
      setResendTimer((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timerRef.current);
  }, [isOpen, resendTimer]);

  if (!isOpen) return null;

  const handleDigitChange = (index, rawVal) => {
    const digit = rawVal.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = digit;
    setOtpDigits(updated);
    setErrorMsg('');

    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    setErrorMsg('');
    const focusIndex = Math.min(pasted.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const entered = otpDigits.join('');

    if (entered.length < 6) {
      setErrorMsg('Please enter the complete 6-digit OTP.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');

    window.setTimeout(() => {
      setIsProcessing(false);
      if (simulateDecline) {
        onPaymentFailure(
          'Transaction declined by issuing bank (Simulated Bank Decline).'
        );
        return;
      }
      if (entered !== generatedOtp) {
        onPaymentFailure(
          'Transaction declined due to incorrect OTP verification code.'
        );
        return;
      }
      onPaymentSuccess({ verifiedEmail: email });
    }, 1500);
  };

  return (
    <div
      className="cc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="3-D Secure OTP Verification"
    >
      <div className="cc-modal-card">
        <div className="cc-modal-header">
          <div className="cc-modal-brand-row">
            <LockIcon size={16} />
            <span>3-D Secure Bank Authentication</span>
          </div>
          {!isProcessing && (
            <button
              type="button"
              className="cc-icon-btn"
              onClick={onClose}
              aria-label="Cancel verification"
            >
              <CloseIcon size={18} />
            </button>
          )}
        </div>

        {isProcessing ? (
          <div className="cc-processing-state">
            <div className="cc-processing-spinner" aria-hidden="true" />
            <h3>Processing Payment</h3>
            <p>Please do not refresh the page or press the back button.</p>
            <p className="cc-processing-sub">
              Authorizing <strong className="cc-tabular">{formatINR(orderTotal)}</strong> via{' '}
              {paymentInfo?.label}
            </p>
          </div>
        ) : (
          <form className="cc-modal-body" onSubmit={handleSubmit}>
            <div className="cc-otp-summary-bar">
              <div>
                <span className="cc-otp-meta-label">Merchant</span>
                <strong>Norment India</strong>
              </div>
              <div>
                <span className="cc-otp-meta-label">Payment</span>
                <strong>{paymentInfo?.label}</strong>
              </div>
              <div>
                <span className="cc-otp-meta-label">Amount</span>
                <strong className="cc-tabular">{formatINR(orderTotal)}</strong>
              </div>
            </div>

            <div className="cc-field">
              <label htmlFor="cc-otp-email">Verification OTP sent to email</label>
              <div className="cc-otp-email-row">
                <input
                  id="cc-otp-email"
                  type="email"
                  className="cc-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="cc-btn cc-btn-secondary cc-btn-sm"
                  disabled={sendingOtp || resendTimer > 0}
                  onClick={() => dispatchOtp(email)}
                >
                  {sendingOtp
                    ? 'Sending...'
                    : resendTimer > 0
                    ? `Resend (${resendTimer}s)`
                    : 'Resend OTP'}
                </button>
              </div>
            </div>

            {deliveryMode === 'demo' && generatedOtp && (
              <div className="cc-demo-otp-banner" role="status">
                <span>
                  Demo Mode — Your verification OTP is:{' '}
                  <strong className="cc-tabular cc-demo-otp-code">{generatedOtp}</strong>
                </span>
                <button
                  type="button"
                  className="cc-link-btn cc-text-xs"
                  onClick={() => setOtpDigits(generatedOtp.split(''))}
                >
                  Auto-fill
                </button>
              </div>
            )}

            {deliveryMode === 'emailjs' && (
              <p className="cc-field-hint cc-text-success">
                A 6-digit OTP has been sent to {email} via EmailJS.
              </p>
            )}

            <div className="cc-otp-inputs-section">
              <label className="cc-field-label">Enter 6-digit One-Time Password</label>
              <div className="cc-otp-boxes" onPaste={handlePaste}>
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className={`cc-otp-box cc-tabular ${errorMsg ? 'is-error' : ''}`}
                    aria-label={`OTP digit ${idx + 1}`}
                  />
                ))}
              </div>
              {errorMsg && (
                <p className="cc-field-error" role="alert">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="cc-modal-actions">
              <button type="submit" className="cc-btn cc-btn-primary cc-btn-full">
                Verify &amp; Pay {formatINR(orderTotal)}
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-secondary cc-btn-full"
                onClick={onClose}
              >
                Cancel &amp; Return
              </button>
            </div>

            <div className="cc-decline-sim-bar">
              <label className="cc-checkbox-row">
                <input
                  type="checkbox"
                  checked={simulateDecline}
                  onChange={(e) => setSimulateDecline(e.target.checked)}
                />
                <span>Simulate Bank Decline (Test Failed Payment)</span>
              </label>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
