import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#0D9488] text-white hover:bg-[#0F766E] border border-transparent',
  secondary: 'bg-[#142338] text-white hover:bg-[#20344D] border border-transparent',
  outline: 'bg-white text-[#172033] border border-[#E5EAF0] hover:bg-[#F5F7FA]',
  ghost: 'bg-transparent text-[#64748B] hover:bg-[#F5F7FA] hover:text-[#172033] border border-transparent',
  danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-transparent',
  link: 'bg-transparent text-[#0D9488] hover:underline border border-transparent px-0',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-xs',
  lg: 'px-5 py-2.5 text-sm',
  icon: 'p-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    disabled={disabled || loading}
    className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D9488]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    {...props}
  >
    {leftIcon}
    {loading ? <span>Loading...</span> : children}
    {rightIcon}
  </button>
);
