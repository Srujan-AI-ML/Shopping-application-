import { useEffect, useRef, useState } from 'react';
import { authenticateWithGoogle } from '../utils/authApi.js';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const PLACEHOLDER_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID_HERE';

let gsiLoadPromise = null;
let initializedClientId = null;

function loadGoogleSdk() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Sign-In is only available in a browser.'));
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google);
  }
  if (gsiLoadPromise) {
    return gsiLoadPromise;
  }

  gsiLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google));
      existing.addEventListener('error', () => {
        gsiLoadPromise = null;
        reject(new Error('Unable to load Google Identity Services. Please check your connection.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = GSI_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google);
      } else {
        gsiLoadPromise = null;
        reject(new Error('Google Sign-In SDK loaded, but identity services are unavailable.'));
      }
    };
    script.onerror = () => {
      gsiLoadPromise = null;
      reject(new Error('Failed to load Google Sign-In. Please check your internet connection.'));
    };
    document.head.appendChild(script);
  });

  return gsiLoadPromise;
}

export function GoogleAuthButton({ mode = 'signin', onSuccess, onError }) {
  const buttonHostRef = useRef(null);
  const latestHandlerRef = useRef(null);
  const isSubmittingRef = useRef(false);

  const [isLoading, setIsLoading] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [statusError, setStatusError] = useState('');

  const rawClientId = (import.meta.env?.VITE_GOOGLE_CLIENT_ID || '').trim();
  const isConfigured =
    Boolean(rawClientId) && rawClientId !== PLACEHOLDER_CLIENT_ID;

  latestHandlerRef.current = async (response) => {
    if (isSubmittingRef.current) return;
    if (!response?.credential) {
      const msg = 'Google sign-in was cancelled or no credential was returned.';
      setStatusError(msg);
      onError?.(msg);
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    setStatusError('');

    try {
      const result = await authenticateWithGoogle({
        credential: response.credential,
        mode,
      });

      if (!result?.user?.sub || !result?.user?.email) {
        throw new Error('Server did not return a verified Google account profile.');
      }

      onSuccess?.(result.user, result.token);
    } catch (err) {
      const msg =
        err?.message ||
        'Unable to verify your Google sign-in with the server. Please try again.';
      setStatusError(msg);
      onError?.(msg);
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (!isConfigured) {
      setSdkReady(false);
      return undefined;
    }

    loadGoogleSdk()
      .then((google) => {
        if (!active || !buttonHostRef.current || !google?.accounts?.id) return;

        if (initializedClientId !== rawClientId) {
          google.accounts.id.initialize({
            client_id: rawClientId,
            callback: (resp) => latestHandlerRef.current?.(resp),
            ux_mode: 'popup',
          });
          initializedClientId = rawClientId;
        }

        buttonHostRef.current.innerHTML = '';
        google.accounts.id.renderButton(buttonHostRef.current, {
          theme: 'outline',
          size: 'large',
          type: 'standard',
          shape: 'rectangular',
          text: mode === 'signup' ? 'signup_with' : 'signin_with',
          width: Math.min(360, buttonHostRef.current.offsetWidth || 340),
        });
        setSdkReady(true);
      })
      .catch((err) => {
        if (!active) return;
        setSdkReady(false);
        setStatusError(err.message);
      });

    return () => {
      active = false;
    };
  }, [isConfigured, rawClientId, mode]);

  const handleFallbackClick = () => {
    if (!isConfigured) {
      const msg =
        'Google Sign-In is not configured yet. Add your Google OAuth Web Client ID to src/modules/account-orders/.env (VITE_GOOGLE_CLIENT_ID) and restart.';
      setStatusError(msg);
      onError?.(msg);
      return;
    }
    if (!sdkReady) {
      setStatusError('Google Sign-In is still loading or unavailable. Please try again.');
    }
  };

  const label =
    mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google';

  return (
    <div className="ao-google-auth">
      <div className="ao-auth-divider" role="separator" aria-label="or">
        <span>or</span>
      </div>

      {isConfigured ? (
        <div className="ao-google-btn-slot" aria-busy={isLoading}>
          <div ref={buttonHostRef} className="ao-google-gsi-host" />
          {!sdkReady && !statusError && (
            <button
              type="button"
              className="ao-google-fallback-btn"
              onClick={handleFallbackClick}
              disabled={isLoading}
            >
              {isLoading ? 'Verifying with Google...' : label}
            </button>
          )}
        </div>
      ) : (
        <div className="ao-google-btn-slot">
          <button
            type="button"
            className="ao-google-fallback-btn"
            onClick={handleFallbackClick}
          >
            <span className="ao-google-g-mark" aria-hidden="true">G</span>
            <span>{label}</span>
          </button>
        </div>
      )}

      {isLoading && (
        <p className="ao-field-hint" role="status" style={{ textAlign: 'center', margin: '6px 0 0 0' }}>
          Verifying Google sign-in...
        </p>
      )}

      {statusError && (
        <div className="ao-alert ao-alert--error" role="alert" style={{ marginTop: '8px' }}>
          <span>{statusError}</span>
        </div>
      )}
    </div>
  );
}

export default GoogleAuthButton;
