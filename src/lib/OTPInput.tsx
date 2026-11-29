import { useId, useRef, type ClipboardEvent, type CSSProperties, type KeyboardEvent } from 'react';
import { useControllableState } from './useControllableState';
import './otp-input.css';

export type OTPInputProps = {
  label: string;
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  autoComplete?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
};

const digitsOnly = (value: string, length: number) => value.replace(/\D/g, '').slice(0, length);

export function OTPInput({ label, length = 6, value: controlledValue, defaultValue = '', onValueChange, name, autoComplete = 'one-time-code', disabled = false, required = false, className = '' }: OTPInputProps) {
  const count = Math.max(1, Math.min(12, Math.floor(length) || 6));
  const [value, setValue] = useControllableState(controlledValue, digitsOnly(defaultValue, count), onValueChange);
  const normalized = digitsOnly(value, count);
  const id = useId();
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const focusAt = (index: number) => inputs.current[Math.max(0, Math.min(count - 1, index))]?.focus();

  const handleChange = (index: number, raw: string) => {
    const pasted = digitsOnly(raw, count);
    if (!raw) {
      setValue(current => current.slice(0, index) + current.slice(index + 1));
      return;
    }
    if (pasted.length > 1) {
      const next = (normalized.slice(0, index) + pasted).slice(0, count);
      setValue(next);
      focusAt(Math.min(index + pasted.length, count - 1));
      return;
    }
    const next = (normalized.slice(0, index) + pasted + normalized.slice(index + 1)).slice(0, count);
    setValue(next);
    if (pasted && index < count - 1) focusAt(index + 1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); focusAt(index - 1); }
    else if (event.key === 'ArrowRight' && index < count - 1) { event.preventDefault(); focusAt(index + 1); }
    else if (event.key === 'Backspace' && !normalized[index] && index > 0) {
      event.preventDefault();
      setValue(current => current.slice(0, index - 1) + current.slice(index));
      focusAt(index - 1);
    }
    else if (event.key === 'Delete' && normalized[index]) {
      event.preventDefault();
      setValue(current => current.slice(0, index) + current.slice(index + 1));
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>, index: number) => {
    const pasted = digitsOnly(event.clipboardData.getData('text'), count);
    if (!pasted) return;
    event.preventDefault();
    setValue((normalized.slice(0, index) + pasted).slice(0, count));
    focusAt(Math.min(index + pasted.length, count - 1));
  };

  return <div className={`q-otp ${className}`}>
    <span className="q-otp__label" id={`${id}-label`}>{label}{required && <span aria-hidden="true"> *</span>}</span>
    {name && <input type="hidden" name={name} value={normalized} />}
    <div className="q-otp__cells" style={{ '--q-otp-length': count } as CSSProperties} role="group" aria-labelledby={`${id}-label`} aria-required={required || undefined}>
      {Array.from({ length: count }, (_, index) => <input
        key={index}
        ref={node => { inputs.current[index] = node; }}
        className="q-otp__cell"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={count}
        value={normalized[index] ?? ''}
        disabled={disabled}
        required={required}
        autoComplete={index === 0 ? autoComplete : 'off'}
        aria-label={`${label}, digit ${index + 1} of ${count}`}
        onChange={event => handleChange(index, event.currentTarget.value)}
        onKeyDown={event => handleKeyDown(event, index)}
        onPaste={event => handlePaste(event, index)}
      />)}
    </div>
  </div>;
}
