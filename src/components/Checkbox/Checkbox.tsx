import React, { useState, useId } from 'react';

export type CheckboxSize = 'sm' | 'md' | 'lg';

const sizeConfig: Record<CheckboxSize, {
  box: string;
  radius: string;
  check: number;
  label: string;
  hint: string;
  gap: string;
}> = {
  sm: {
    box: 'size-7',
    radius: 'rounded-lg',
    check: 12,
    label: 'text-sm font-semibold',
    hint: 'text-sm',
    gap: 'gap-2.5',
  },
  md: {
    box: 'size-9',
    radius: 'rounded-lg',
    check: 14,
    label: 'text-base font-semibold',
    hint: 'text-base',
    gap: 'gap-3',
  },
  lg: {
    box: 'size-11',
    radius: 'rounded-lg',
    check: 18,
    label: 'text-lg font-semibold',
    hint: 'text-lg',
    gap: 'gap-4',
  },
};

const CheckIcon = ({ size }: { size: number }) => (
  <svg
    className="block shrink-0"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    <path d="M5 13l4 4L19 7" />
  </svg>
);

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: string;
  hint?: string;
  size?: CheckboxSize;
}

export const Checkbox = ({
  label,
  hint,
  size = 'md',
  checked,
  defaultChecked,
  onChange,
  disabled,
  className = '',
  ...props
}: CheckboxProps) => {
  const id = useId();
  const [internalChecked, setInternalChecked] = useState(defaultChecked ?? false);

  const isControlled = checked !== undefined;
  const isChecked = isControlled ? checked : internalChecked;
  const s = sizeConfig[size];

  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center ${s.gap} ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
      } ${className}`}
    >
      <div
        className={`relative shrink-0 overflow-hidden ${s.box} ${s.radius} transition-colors ${
          isChecked ? 'bg-gray-900' : 'bg-gray-100'
        }`}
      >
        <input
          id={id}
          type="checkbox"
          className="sr-only"
          checked={isControlled ? checked : internalChecked}
          disabled={disabled}
          onChange={(e) => {
            if (!isControlled) setInternalChecked(e.target.checked);
            onChange?.(e);
          }}
          {...props}
        />
        <span
          className={`pointer-events-none absolute inset-0 flex items-center justify-center text-white transition-opacity ${
            isChecked ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden
        >
          <CheckIcon size={s.check} />
        </span>
      </div>

      {(label || hint) && (
        <span className="flex items-baseline gap-1.5">
          {label && (
            <span className={`text-gray-900 ${s.label}`}>{label}</span>
          )}
          {hint && (
            <span className={`text-gray-400 ${s.hint}`}>{hint}</span>
          )}
        </span>
      )}
    </label>
  );
};
