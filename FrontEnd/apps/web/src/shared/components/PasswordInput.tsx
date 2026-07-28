/**
 * PasswordInput — password field with an inline show/hide toggle.
 */

import { forwardRef, useState } from 'react';

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  invalid?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput({ invalid, className = '', id, ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <div className="position-relative">
        <input
          {...props}
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          className={`form-control pe-5${invalid ? ' is-invalid' : ''}${className ? ` ${className}` : ''}`}
        />
        <button
          type="button"
          className="btn btn-link position-absolute top-50 end-0 translate-middle-y text-muted px-2 py-0 border-0 text-decoration-none"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-controls={id}
          tabIndex={-1}
        >
          <i className={`bi bi-eye${visible ? '-slash' : ''}`} aria-hidden="true" />
        </button>
      </div>
    );
  },
);
