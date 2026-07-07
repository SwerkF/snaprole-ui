import React, { useState, useId } from 'react';
import type { InlineAutocompleteProps } from '../../lib/inlineAutocomplete';
import { useInlineAutocomplete } from '../../lib/useInlineAutocomplete';

export type InputType = 'text' | 'email' | 'password' | 'phoneNumber' | 'creditCard';
export type InputSize = 'sm' | 'md' | 'lg';

const sizeConfig: Record<InputSize, {
  wrapper: string;
  inner: string;
  labelFloating: string;
  labelCentered: string;
  inputText: string;
  inputPt: string;
  divider: string;
  errorText: string;
}> = {
  sm: {
    wrapper: 'px-4 py-2 gap-2',
    inner: 'h-8',
    labelFloating: 'top-0 text-[10px]',
    labelCentered: 'text-sm',
    inputText: 'text-sm',
    inputPt: 'pt-3.5',
    divider: 'h-5',
    errorText: 'text-xs',
  },
  md: {
    wrapper: 'px-5 py-4 gap-3',
    inner: 'h-11',
    labelFloating: 'top-1 text-xs',
    labelCentered: 'text-base',
    inputText: 'text-base',
    inputPt: 'pt-5',
    divider: 'h-8',
    errorText: 'text-xs',
  },
  lg: {
    wrapper: 'px-6 py-5 gap-4',
    inner: 'h-14',
    labelFloating: 'top-2 text-sm',
    labelCentered: 'text-lg',
    inputText: 'text-lg',
    inputPt: 'pt-7',
    divider: 'h-10',
    errorText: 'text-sm',
  },
};

const EyeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

export interface InputProps
  extends
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>,
    InlineAutocompleteProps {
  label?: string;
  type?: InputType;
  size?: InputSize;
  error?: string;
  leftElement?: React.ReactElement;
  rightElement?: React.ReactElement;
  /** Ref for the native `<input>` (e.g. programmatic focus from a parent). */
  inputRef?: React.Ref<HTMLInputElement>;
}



export const Input = ({
  label,
  type = 'text',
  size = 'md',
  error,
  leftElement,
  rightElement,
  inputRef,
  className = '',
  value,
  defaultValue,
  placeholder,
  onFocus,
  onBlur,
  onChange,
  onKeyDown,
  autocompleteSuggestions,
  getAutocompleteSuggestion,
  autocompleteSuggestion,
  onAutocompleteComplete,
  'aria-autocomplete': ariaAutocompleteProp,
  ...restInputProps
}: InputProps) => {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(
    (defaultValue as string) ?? ''
  );

  const isControlled = value !== undefined;
  const currentValue = isControlled ? (value as string) : internalValue;
  const isFloating = focused || (currentValue !== '' && currentValue !== undefined);
  const actualType = type === 'password' ? (showPassword ? 'text' : 'password') : type;
  const s = sizeConfig[size];
  /** Native placeholder sits above the label in z-order; hide it until the label has floated. */
  const resolvedPlaceholder =
    label && !isFloating ? undefined : placeholder;

  const borderClass = error
    ? 'border-red-400'
    : focused
      ? 'border-gray-400'
      : 'border-gray-200';

  const autocompleteConfig: InlineAutocompleteProps = {
    autocompleteSuggestions,
    getAutocompleteSuggestion,
    autocompleteSuggestion,
    onAutocompleteComplete,
  };

  const { active: autocompleteActive, suffix, tryAcceptCompletion } = useInlineAutocomplete(
    currentValue,
    autocompleteConfig,
    actualType !== 'password'
  );

  const inputTypography = `${s.inputText} ${label && isFloating ? s.inputPt : ''}`;

  const applyCompletedValue = (
    completed: string,
    event: React.KeyboardEvent<HTMLInputElement>
  ) => {
    const input = event.currentTarget;
    input.value = completed;
    if (!isControlled) setInternalValue(completed);
    onChange?.({
      ...event,
      target: input,
      currentTarget: input,
    } as unknown as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div className={className}>
      <div
        className={`flex items-center rounded-full border transition-colors bg-white ${s.wrapper} ${borderClass}`}
      >
        {leftElement && (
          <>
            <span className="shrink-0 text-gray-700">{leftElement}</span>
            <div className={`w-px bg-gray-200 shrink-0 ${s.divider}`} />
          </>
        )}

        <div className={`relative flex-1 ${s.inner}`}>
          {label && (
            <label
              htmlFor={id}
              className={`absolute left-0 pointer-events-none transition-all duration-150 ease-out text-gray-400 ${
                isFloating
                  ? s.labelFloating
                  : `top-1/2 -translate-y-1/2 ${s.labelCentered}`
              }`}
            >
              {label}
            </label>
          )}
          {autocompleteActive && suffix && (
            <div
              aria-hidden
              className={`absolute inset-0 z-0 w-full overflow-hidden whitespace-pre pointer-events-none font-semibold ${inputTypography}`}
            >
              <span className="invisible">{currentValue}</span>
              <span className="text-gray-400">{suffix}</span>
            </div>
          )}
          <input
            id={id}
            type={actualType}
            placeholder={resolvedPlaceholder}
            className={`absolute inset-0 z-10 w-full bg-transparent outline-none text-gray-900 font-semibold ${inputTypography}`}
            value={isControlled ? value : internalValue}
            {...restInputProps}
            aria-autocomplete={
              autocompleteActive && suffix
                ? ariaAutocompleteProp ?? 'inline'
                : ariaAutocompleteProp
            }
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            onChange={(e) => {
              if (!isControlled) setInternalValue(e.target.value);
              onChange?.(e);
            }}
            onKeyDown={(e) => {
              if (tryAcceptCompletion(e, (completed) => applyCompletedValue(completed, e))) {
                return;
              }
              onKeyDown?.(e);
            }}
            ref={inputRef}
          />
        </div>

        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}

        {rightElement && (
          <span className="shrink-0">{rightElement}</span>
        )}
      </div>

      {error && (
        <p className={`mt-1.5 text-red-500 pl-5 ${s.errorText}`}>{error}</p>
      )}
    </div>
  );
};