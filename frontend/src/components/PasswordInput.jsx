import React, { useState } from 'react';

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder,
  required = true,
  minLength,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="qh-input-wrap">
      <i className="fas fa-lock qh-input-icon" />
      <input
        type={visible ? 'text' : 'password'}
        id={id}
        name={name}
        className="qh-input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        style={{ paddingRight: '2.75rem' }}
      />
      <button
        type="button"
        className="qh-password-toggle"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        <i className={`fas ${visible ? 'fa-eye-slash' : 'fa-eye'}`} />
      </button>
    </div>
  );
}
