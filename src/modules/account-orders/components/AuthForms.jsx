import { useState } from 'react';
import { Card } from '../../../shared/components';
import { SignInForm } from './SignInForm.jsx';
import { CreateAccountForm } from './CreateAccountForm.jsx';
import { ForgotPasswordFlow } from './ForgotPasswordFlow.jsx';

export function AuthForms({ initialMode = 'signin', onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetSuccessMessage, setResetSuccessMessage] = useState('');

  const isSignIn = mode === 'signin';
  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';

  return (
    <div className="ao-auth-wrapper">
      <Card className="ao-auth-card" padding="var(--space-6)">
        {!isForgot && (
          <>
            <div className="ao-auth-header">
              <h2 className="ao-auth-title">
                {isSignIn ? 'Sign in to your account' : 'Create your account'}
              </h2>
              <p className="ao-auth-subtitle">
                {isSignIn
                  ? 'Access your profile details, saved shipping addresses, and orders.'
                  : 'Join ShopSphere to manage delivery addresses and track purchases.'}
              </p>
            </div>

            <div className="ao-auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={isSignIn}
                className={`ao-auth-tab ${isSignIn ? 'ao-auth-tab--active' : ''}`.trim()}
                onClick={() => {
                  setResetSuccessMessage('');
                  setMode('signin');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                className={`ao-auth-tab ${isRegister ? 'ao-auth-tab--active' : ''}`.trim()}
                onClick={() => {
                  setResetSuccessMessage('');
                  setMode('register');
                }}
              >
                Create Account
              </button>
            </div>
          </>
        )}

        {isForgot ? (
          <ForgotPasswordFlow
            initialEmail={forgotEmail}
            onBackToSignIn={() => setMode('signin')}
            onResetSuccess={(message) => {
              setResetSuccessMessage(message || 'Password reset successfully.');
              setMode('signin');
            }}
          />
        ) : isSignIn ? (
          <SignInForm
            statusMessage={resetSuccessMessage}
            onSwitchToRegister={() => {
              setResetSuccessMessage('');
              setMode('register');
            }}
            onForgotPassword={(currentEmail) => {
              setResetSuccessMessage('');
              setForgotEmail(currentEmail || '');
              setMode('forgot');
            }}
            onSuccess={onAuthSuccess}
          />
        ) : (
          <CreateAccountForm
            onSwitchToSignIn={() => setMode('signin')}
            onSuccess={onAuthSuccess}
          />
        )}
      </Card>
    </div>
  );
}

export default AuthForms;
