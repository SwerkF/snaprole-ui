import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import * as Radix from '@radix-ui/react-dropdown-menu';
import gsap from 'gsap';

export type SelectSize = 'sm' | 'md' | 'lg';

const sizeConfig: Record<SelectSize, {
  wrapper: string;
  inner: string;
  labelFloating: string;
  labelCentered: string;
  valueText: string;
  valuePt: string;
  divider: string;
  errorText: string;
}> = {
  sm: {
    wrapper: 'px-4 py-2 gap-2',
    inner: 'h-8',
    labelFloating: 'top-0 text-[10px]',
    labelCentered: 'text-sm',
    valueText: 'text-sm',
    valuePt: 'pt-3.5',
    divider: 'h-5',
    errorText: 'text-xs',
  },
  md: {
    wrapper: 'px-5 py-4 gap-3',
    inner: 'h-11',
    labelFloating: 'top-1 text-xs',
    labelCentered: 'text-base',
    valueText: 'text-base',
    valuePt: 'pt-5',
    divider: 'h-8',
    errorText: 'text-xs',
  },
  lg: {
    wrapper: 'px-6 py-5 gap-4',
    inner: 'h-14',
    labelFloating: 'top-2 text-sm',
    labelCentered: 'text-lg',
    valueText: 'text-lg',
    valuePt: 'pt-7',
    divider: 'h-10',
    errorText: 'text-sm',
  },
};

const ChevronDownIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 13l4 4L19 7" />
  </svg>
);

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectInputProps {
  label?: string;
  size?: SelectSize;
  error?: string;
  leftElement?: React.ReactElement;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export const SelectInput = ({
  label,
  size = 'md',
  error,
  leftElement,
  options,
  placeholder,
  value,
  defaultValue,
  onChange,
  disabled = false,
  className = '',
}: SelectInputProps) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(defaultValue ?? '');

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value! : internalValue;
  const selectedOption = options.find((o) => o.value === currentValue);
  const isFloating = isOpen || currentValue !== '';
  const s = sizeConfig[size];

  const contentRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  useLayoutEffect(() => {
    if (!contentRef.current) return;
    gsap.set(contentRef.current, { opacity: 0, y: -8, pointerEvents: 'none' });
  }, []);

  useEffect(() => {
    if (isFirstRender.current) { isFirstRender.current = false; return; }
    if (!contentRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf(contentRef.current);
    if (isOpen) {
      contentRef.current.style.pointerEvents = 'auto';
      gsap.fromTo(contentRef.current, { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: prefersReduced ? 0 : 0.15, ease: 'power2.out' });
    } else {
      gsap.to(contentRef.current, {
        opacity: 0, y: -8, duration: prefersReduced ? 0 : 0.1, ease: 'power2.in',
        onComplete: () => { if (contentRef.current) contentRef.current.style.pointerEvents = 'none'; },
      });
    }
  }, [isOpen]);

  const borderClass = error
    ? 'border-red-400'
    : isOpen
      ? 'border-gray-400'
      : 'border-gray-200';

  return (
    <div className={className}>
      <Radix.Root
        open={isOpen}
        onOpenChange={(next) => { if (!disabled) setIsOpen(next); }}
      >
        <Radix.Trigger asChild>
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-label={label ?? placeholder ?? 'Select'}
            className={`flex w-full items-center rounded-full border transition-colors bg-white ${s.wrapper} ${borderClass} disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer`}
          >
            {leftElement && (
              <>
                <span className="shrink-0 text-gray-700">{leftElement}</span>
                <div className={`w-px bg-gray-200 shrink-0 ${s.divider}`} />
              </>
            )}

            <div className={`relative flex-1 text-left ${s.inner}`}>
              {label && (
                <span
                  className={`absolute left-0 pointer-events-none transition-all duration-150 ease-out text-gray-400 ${
                    isFloating
                      ? s.labelFloating
                      : `top-1/2 -translate-y-1/2 ${s.labelCentered}`
                  }`}
                >
                  {label}
                </span>
              )}
              {selectedOption && (
                <span
                  className={`absolute inset-0 flex text-gray-900 font-semibold ${s.valueText} ${
                    label && isFloating ? `items-start ${s.valuePt}` : 'items-center'
                  }`}
                >
                  {selectedOption.label}
                </span>
              )}
            </div>

            <span
              className={`shrink-0 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            >
              <ChevronDownIcon />
            </span>
          </button>
        </Radix.Trigger>

        <Radix.Portal>
          <Radix.Content
            ref={contentRef}
            forceMount
            align="start"
            side="bottom"
            sideOffset={8}
            className="z-50 rounded-2xl border border-gray-200 bg-white shadow-sm p-2 w-(--radix-dropdown-menu-trigger-width)"
          >
            {placeholder && (
              <p className="px-3 pt-1 pb-2 text-[10px] font-medium text-gray-400 uppercase tracking-wide">
                {placeholder}
              </p>
            )}
            {options.map((opt) => (
              <Radix.Item
                key={opt.value}
                onSelect={() => {
                  if (!isControlled) setInternalValue(opt.value);
                  onChange?.(opt.value);
                }}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer select-none outline-none text-gray-900 data-highlighted:bg-gray-50"
              >
                <span className="flex-1">{opt.label}</span>
                {currentValue === opt.value && (
                  <span className="shrink-0 text-gray-700">
                    <CheckIcon />
                  </span>
                )}
              </Radix.Item>
            ))}
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>

      {error && (
        <p className={`mt-1.5 text-red-500 pl-5 ${s.errorText}`}>{error}</p>
      )}
    </div>
  );
};
