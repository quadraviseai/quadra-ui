import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import './password-input.css';

export type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  showLabel?: string;
  hideLabel?: string;
};

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput({ showLabel = 'Show password', hideLabel = 'Hide password', className = '', ...props }, ref) {
  const [visible, setVisible] = useState(false);
  const label = visible ? hideLabel : showLabel;
  return <span className="q-password-input">
    <input {...props} ref={ref} type={visible ? 'text' : 'password'} className={`q-input ${className}`} />
    <button type="button" className="q-password-input__toggle" aria-label={label} aria-pressed={visible} onClick={() => setVisible(value => !value)}>
      {visible ? 'Hide' : 'Show'}
    </button>
  </span>;
});
