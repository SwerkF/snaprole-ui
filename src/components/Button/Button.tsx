import React from 'react';
import { variantConfig, sizeConfig } from './buttonConfig';
import type { ButtonVariant, ButtonSize } from './buttonConfig';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) => {
  const v = variantConfig[variant];
  const s = sizeConfig[size];

  return (
    <button
      disabled={disabled}
      className={`
        inline-flex items-center justify-center rounded-full font-normal
        transition-colors cursor-pointer
        disabled:cursor-not-allowed
        ${v.base} ${v.hover} ${v.active} ${v.disabled}
        ${s}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};
