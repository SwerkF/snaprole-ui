import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = ({ className = '', ...props }: InputProps) => {
  return (
    <input 
      className={`px-4 py-2 border border-gray-300 rounded hover:border-gray-400 transition-colors ${className}`}
      {...props}
    />
  );
};