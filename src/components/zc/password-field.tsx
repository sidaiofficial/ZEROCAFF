'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  required = true,
  minLength = 8,
  error,
  name,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  error?: string;
  name?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="form-field">
      <span>{label}</span>
      <div className={`zc-pw-wrap ${error ? 'has-error' : ''}`}>
        <input
          name={name}
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
        />
        <button
          type="button"
          className="zc-pw-toggle"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.replace(/\s*\*\s*$/, '')}` : `Show ${label.replace(/\s*\*\s*$/, '')}`}
          aria-pressed={visible}
          tabIndex={0}
        >
          {visible ? <EyeOff size={16} strokeWidth={1.7} /> : <Eye size={16} strokeWidth={1.7} />}
        </button>
      </div>
      {error && <small className="zc-field-error" role="alert">{error}</small>}
    </label>
  );
}
