import React, { useState } from 'react';
import { variantConfig, sizeConfig } from './buttonConfig';
import type { ButtonVariant, ButtonSize } from './buttonConfig';
  import { LoadingIcons, type LoadingIconType } from '../LoadingIcons/LoadingIcons';
import {
  apiRequest,
  type RequestOptions,
  type ApiResponse,
  type ApiError,
} from '../../lib/request';

export interface ButtonProps<TBody = unknown, TResponse = unknown> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  disabled?: boolean;
  loadingIconType?: LoadingIconType;
  loadingIconSize?: number;
  /** URL passed to apiRequest. Omit to disable the request behavior. */
  url?: string;
  /** Every option apiRequest supports: method, body, headers, mergeHeaders,
   *  timeout, signal, baseUrl, params, parseJson. */
  requestOptions?: RequestOptions<TBody>;
  onSuccess?: (res: ApiResponse<TResponse>) => void;
  onError?: (err: ApiError) => void;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled = false,
  url,
  loadingIconType = 1,
  loadingIconSize = 40,
  requestOptions,
  onSuccess,
  onError,
  onClick,
}: ButtonProps) => {
  const v = variantConfig[variant];
  const s = sizeConfig[size];
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    setIsLoading(true);
    try {
      if (onClick) {
        onClick(e);
      }
      if (url) {
        const result = await apiRequest(url, requestOptions);
        if (result.ok) {
          onSuccess?.(result);
        } else {
          onError?.(result);
        }
      }
    } catch (error) {
      onError?.(error as ApiError);
    } finally {
      setIsLoading(false);
    }
  };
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
        ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
      `}
      onClick={handleClick}
    >
      {isLoading ? <LoadingIcons type={loadingIconType} size={loadingIconSize} /> : children}
    </button>
  );
};
