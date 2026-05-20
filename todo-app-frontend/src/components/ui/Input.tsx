import { forwardRef, useState, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  showPasswordToggle?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      className = '',
      id,
      type,
      showPasswordToggle,
      disabled,
      ...props
    },
    ref,
  ) => {
    const [passwordVisible, setPasswordVisible] = useState(false);
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    const isPassword = type === 'password';
    const toggleEnabled = isPassword && showPasswordToggle !== false;
    const inputType = toggleEnabled && passwordVisible ? 'text' : type;

    const inputElement = (
      <input
        ref={ref}
        id={inputId}
        type={inputType}
        disabled={disabled}
        className={`input-group__input ${error ? 'input-group__input--error' : ''}`}
        {...props}
      />
    );

    return (
      <div className={`input-group ${className}`}>
        {label && (
          <label htmlFor={inputId} className="input-group__label">
            {label}
          </label>
        )}
        {toggleEnabled ? (
          <div className="input-group__password">
            {inputElement}
            <button
              type="button"
              className="input-group__toggle"
              onClick={() => setPasswordVisible((visible) => !visible)}
              disabled={disabled}
              aria-label={passwordVisible ? 'Hide password' : 'Show password'}
              aria-pressed={passwordVisible}
            >
              {passwordVisible ? 'Hide' : 'Show'}
            </button>
          </div>
        ) : (
          inputElement
        )}
        {error && <span className="input-group__error">{error}</span>}
        {hint && !error && <span className="input-group__hint">{hint}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';
