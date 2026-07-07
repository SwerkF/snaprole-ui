import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as Radix from '@radix-ui/react-dropdown-menu';
import gsap from 'gsap';
import { LoadingIcons, type LoadingIconType } from '../LoadingIcons/LoadingIcons';

// ─── DropdownTrigger ────────────────────────────────────────────────────────
// Use this (or any native element / React.forwardRef component) as the trigger prop.
// Plain function components that don't spread props won't work with asChild.

export interface DropdownTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const DropdownTrigger = React.forwardRef<HTMLButtonElement, DropdownTriggerProps>(
  ({ children, className = '', ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
);
DropdownTrigger.displayName = 'DropdownTrigger';

// ─── DropdownSeparator ──────────────────────────────────────────────────────

export interface DropdownSeparatorProps {
  className?: string;
}

export const DropdownSeparator = ({ className = '' }: DropdownSeparatorProps) => (
  <Radix.Separator className={`my-1 mx-2 h-px bg-gray-100 ${className}`} />
);

// ─── DropdownLabel ──────────────────────────────────────────────────────────

export interface DropdownLabelProps {
  children: React.ReactNode;
  className?: string;
}

export const DropdownLabel = ({ children, className = '' }: DropdownLabelProps) => (
  <Radix.Label
    className={`px-3 py-1.5 text-[10px] font-medium text-gray-400 uppercase ${className}`}
  >
    {children}
  </Radix.Label>
);

// ─── DropdownItem ───────────────────────────────────────────────────────────

export interface DropdownItemProps {
  children: React.ReactNode;
  icon?: React.ReactElement;
  rightElement?: React.ReactElement;
  destructive?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  loadingIconType?: LoadingIconType;
  loadingIconSize?: number;
  onClick?: (e: Event) => void;
  className?: string;
  onActionError?: (err: unknown) => void;
}

export const DropdownItem = ({
  children,
  icon,
  rightElement,
  destructive = false,
  disabled = false,
  isLoading = false,
  loadingIconType = 1,
  loadingIconSize = 20,
  onClick,
  className = '',
  onActionError,
}: DropdownItemProps) => {
  const handleSelect = (e: Event) => {
    void (async () => {
      try {
        onClick?.(e);
      } catch (error: unknown) {
        onActionError?.(error);
      }
    })();
  };
  return (
    <Radix.Item
      disabled={disabled || isLoading}
      onSelect={handleSelect}
      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer select-none outline-none ${
        destructive
          ? 'text-red-500 data-highlighted:bg-red-50'
          : 'text-gray-900 data-highlighted:bg-gray-50'
      } data-disabled:opacity-40 data-disabled:pointer-events-none ${className}`}
    >
      {icon && <span className="shrink-0 text-current">{icon}</span>}
      <span className="flex-1">{children}</span>
      {rightElement && <span className="shrink-0 text-gray-400">{rightElement}</span>}
      {isLoading && <LoadingIcons type={loadingIconType} size={loadingIconSize} />}
    </Radix.Item>
  );
};

// ─── DropdownMenu ───────────────────────────────────────────────────────────

export interface DropdownMenuProps {
  trigger: React.ReactElement;
  children: React.ReactNode;
  align?: 'start' | 'center' | 'end';
  side?: 'top' | 'bottom' | 'left' | 'right';
  sideOffset?: number;
  matchTriggerWidth?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export const DropdownMenu = ({
  trigger,
  children,
  align = 'start',
  side = 'bottom',
  sideOffset = 8,
  matchTriggerWidth = false,
  open,
  defaultOpen = false,
  onOpenChange,
  className = '',
}: DropdownMenuProps) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : internalOpen;

  const contentRef = useRef<HTMLDivElement>(null);
  const initialOpenRef = useRef(isOpen);
  const isFirstRender = useRef(true);

  const handleOpenChange = (next: boolean) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useLayoutEffect(() => {
    if (!contentRef.current) return;
    gsap.set(contentRef.current, {
      opacity: initialOpenRef.current ? 1 : 0,
      y: initialOpenRef.current ? 0 : -8,
      pointerEvents: initialOpenRef.current ? 'auto' : 'none',
    });
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!contentRef.current) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.killTweensOf(contentRef.current);

    if (isOpen) {
      contentRef.current.style.pointerEvents = 'auto';
      gsap.to(contentRef.current, {
        opacity: 1,
        y: 0,
        duration: prefersReduced ? 0 : 0.15,
        ease: 'power2.out',
      });
    } else {
      gsap.to(contentRef.current, {
        opacity: 0,
        y: -8,
        duration: prefersReduced ? 0 : 0.1,
        ease: 'power2.in',
        onComplete: () => {
          if (contentRef.current) {
            contentRef.current.style.pointerEvents = 'none';
          }
        },
      });
    }
  }, [isOpen]);

  return (
    <Radix.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Radix.Trigger asChild>{trigger}</Radix.Trigger>
      <Radix.Portal>
        <Radix.Content
          ref={contentRef}
          forceMount
          align={align}
          side={side}
          sideOffset={sideOffset}
          className={`z-50 rounded-2xl border border-gray-200 bg-white shadow-sm p-2 ${
            matchTriggerWidth
              ? 'w-(--radix-dropdown-menu-trigger-width)'
              : 'min-w-[200px]'
          } ${className}`}
        >
          {children}
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
};
