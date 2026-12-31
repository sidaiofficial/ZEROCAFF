'use client';

import { phoneCountryOptions } from '@/lib/dial-codes';

export default function PhoneField({
  label = 'Phone Number *',
  countryCode,
  onCountryCodeChange,
  phone,
  onPhoneChange,
  required = true,
  error,
}: {
  label?: string;
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
  phone: string;
  onPhoneChange: (phone: string) => void;
  required?: boolean;
  error?: string;
}) {
  return (
    <div className="form-field">
      <label htmlFor="zc-phone-input">
        <span>{label}</span>
      </label>
      <div className={`zc-phone-row ${error ? 'has-error' : ''}`}>
        <select
          className="zc-phone-code"
          aria-label="Country calling code"
          value={countryCode}
          onChange={(e) => onCountryCodeChange(e.target.value)}
        >
          {phoneCountryOptions.map((opt) => (
            <option key={opt.code} value={opt.code}>
              {opt.code} ({opt.dialCode}) — {opt.name}
            </option>
          ))}
        </select>
        <input
          id="zc-phone-input"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          required={required}
          placeholder="98765 43210"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value.replace(/[^\d\s()-]/g, ''))}
          aria-invalid={Boolean(error)}
        />
      </div>
      {error && <small className="zc-field-error" role="alert">{error}</small>}
    </div>
  );
}
