import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  error,
  className = '',
  id,
  ...props
}) => (
  <div className="w-full">
    {label && (
      <label htmlFor={id} className="block text-xs font-medium text-[#172033] mb-1">
        {label}
      </label>
    )}
    <input
      id={id}
      className={`w-full rounded-[8px] border bg-white px-3 py-2 text-xs text-[#172033] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 ${
        error ? 'border-[#DC2626] focus:border-[#DC2626]' : 'border-[#E5EAF0] focus:border-[#0D9488]'
      } ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-[11px] text-[#DC2626]">{error}</p>}
    {!error && helperText && <p className="mt-1 text-[11px] text-[#64748B]">{helperText}</p>}
  </div>
);
