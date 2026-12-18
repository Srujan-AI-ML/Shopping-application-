import { useState } from 'react';
import { Card } from '../../../shared/components';
import { SignInForm } from './SignInForm.jsx';
import { CreateAccountForm } from './CreateAccountForm.jsx';

export function AuthForms({ initialMode = 'signin', onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);

  const isSignIn = mode === 'signin';

  return (
    <div className="ao-auth-wrapper">
      <Card className="ao-auth-card" padding="var(--space-6)">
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
            onClick={() => setMode('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isSignIn}
            className={`ao-auth-tab ${!isSignIn ? 'ao-auth-tab--active' : ''}`.trim()}
            onClick={() => setMode('register')}
          >
            Create Account
          </button>
        </div>

        {isSignIn ? (
          <SignInForm
            onSwitchToRegister={() => setMode('register')}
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
