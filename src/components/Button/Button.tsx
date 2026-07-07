import React from 'react';
import { variantConfig, sizeConfig } from './buttonConfig';
import type { ButtonVariant, ButtonSize } from './buttonConfig';
import { LoadingIcons, type LoadingIconType } from '../LoadingIcons/LoadingIcons';

export interface ButtonProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  disabled?: boolean;
  isLoading?: boolean;
  loadingIconType?: LoadingIconType;
  loadingIconSize?: number;
  onActionError?: (err: unknown) => void;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled = false,
  isLoading = false,
  loadingIconType = 1,
  loadingIconSize = 40,
  onActionError,
  onClick,
}: ButtonProps) => {
  const v = variantConfig[variant];
  const s = sizeConfig[size];

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      if (onClick) {
        onClick(e);
      }
    } catch (error: unknown) {
      onActionError?.(error);
    };
  }
  return (
    <button
      disabled={disabled || isLoading}
      className={`
      inline-flex items-center justify-center rounded-full font-normal
      transition-colors cursor-pointer
      disabled:cursor-not-allowed
      ${v.base} ${v.hover} ${v.active} ${v.disabled}
      ${s}
      ${fullWidth ? 'w-full' : ''}
      ${className}
    `}
      onClick={handleClick}
    >
      {isLoading ? <LoadingIcons type={loadingIconType} size={loadingIconSize} /> : children}
    </button>
  );
};
