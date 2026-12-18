import { useState } from 'react';

/**
 * Reusable accessible form input with optional password toggle and inline error.
 */
export function FormField({
  id,
  name,
  label,
  labelAction = null,
  type = 'text',
  value,
  onChange,
  onBlur,
  error = '',
  hint = '',
  placeholder = '',
  autoComplete,
  optional = false,
  required = false,
  className = '',
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword && showPassword ? 'text' : type;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`ao-field ${className}`.trim()}>
      <div className="ao-label-row">
        <label className="ao-label" htmlFor={id}>
          {label}
          {optional && <span className="ao-label-optional">(Optional)</span>}
        </label>
        {labelAction}
      </div>

      <div className="ao-input-group">
        <input
          id={id}
          name={name || id}
          type={inputType}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`ao-input ${isPassword ? 'ao-input--with-toggle' : ''} ${
            error ? 'ao-input--error' : ''
          }`.trim()}
        />

        {isPassword && (
          <button
            type="button"
            className="ao-password-toggle"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      {hint && !error && (
        <span id={hintId} className="ao-field-hint">
          {hint}
        </span>
      )}

      {error && (
        <span id={errorId} role="alert" className="ao-field-error">
          {error}
        </span>
      )}
    </div>
  );
}

export default FormField;
