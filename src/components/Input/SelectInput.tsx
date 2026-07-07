import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { KeyboardShortcut } from '../../lib/keyboardShortcut';
import { useKeyboardShortcut } from '../../lib/useKeyboardShortcut';
import { Skeleton } from '../Skeleton/Skeleton';
import { Input, type InputSize } from './Input';

export type SelectSize = InputSize;

/** @deprecated Use `KeyboardShortcut` (exported from this library). */
export type SelectInputFocusShortcut = KeyboardShortcut;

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

/**
 * Best-effort mapping when the API returns JSON arrays (e.g. `{ value, label }`, `{ id, name }`).
 * Override with `parseOptions` on `SelectInput` for custom shapes.
 */
export function defaultParseSelectOptions(data: unknown): SelectOption[] {
  if (!Array.isArray(data)) return [];
  return data.map((item) => {
    if (item && typeof item === 'object') {
      const o = item as Record<string, unknown>;
      if ('value' in o && 'label' in o) {
        return { value: String(o.value), label: String(o.label) };
      }
      if ('id' in o && 'name' in o) {
        return { value: String(o.id), label: String(o.name) };
      }
      if ('id' in o && 'title' in o) {
        return { value: String(o.id), label: String(o.title) };
      }
    }
    const s = String(item);
    return { value: s, label: s };
  });
}

/** Default case-insensitive match on option `label`. */
export function defaultFilterSelectOption(option: SelectOption, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return option.label.toLowerCase().includes(q);
}

export interface SelectInputProps {
  label?: string;
  size?: SelectSize;
  error?: string;
  leftElement?: React.ReactElement;
  isLoading?: boolean;
  isLoadingMore?: boolean;
  // isHasMore?: boolean;
  /** Option list supplied by the parent (static or from an API). */
  options?: SelectOption[];
  /**
   * When true, narrows `options` by the typed query inside the component.
   * Set false when the parent updates `options` (remote search, custom filtering).
   * Default: true.
   */
  filterOptions?: boolean;
  /** Override default label matching used when `filterOptions` is true. */
  filterOption?: (option: SelectOption, query: string) => boolean;
  /** Native input placeholder (e.g. type to filter). */
  placeholder?: string;
  /** Optional small heading above the option list when it is open. */
  listHeading?: string;
  /** When false, hides the chevron on the right. Default: true. */
  showChevron?: boolean;
  /**
   * Optional hint on the right (e.g. keyboard shortcut text). Non-interactive; sits beside the chevron when shown.
   * Hidden while the field is focused so it does not clash with typing.
   */
  shortcutHint?: React.ReactNode;
  /**
   * When set, this key combo focuses the field from anywhere on the page (except when another input/textarea/select or contenteditable is focused).
   */
  shortcutFocus?: KeyboardShortcut;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  /**
   * Debounces `onChange` while typing (e.g. remote search). The field text updates immediately;
   * use `0` to call `onChange` on every keystroke. Selection still notifies `onChange` immediately.
   */
  searchDebounceMs?: number;
  parseOptions?: (data: unknown) => SelectOption[];
  /**
   * Classes for the options panel (rendered in a `document.body` portal, `position: fixed`).
   * Defaults include border/shadow and `max-h-60 overflow-y-auto`. Override for height/z-index.
   */
  listClassName?: string;
}

const BLUR_CLOSE_MS = 180;
/** Distance from bottom of the option list to trigger loading the next remote page. */
const REMOTE_SCROLL_LOAD_THRESHOLD_PX = 56;

const DEFAULT_LIST_PANEL_CLASS = [
  'z-[10000] box-border',
  'rounded-2xl border border-gray-200 bg-white p-2 shadow-lg',
  'min-h-0 min-w-0 overflow-y-auto overscroll-contain touch-pan-y',
].join(' ');

type SelectListCoords = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

const SelectInputOptionsSkeleton = () => (
  <div className="flex flex-col gap-2 px-2 py-3" aria-busy aria-label="Loading options">
    <Skeleton variant="text" className="h-9 w-full rounded-xl" animation="shimmer" />
    <Skeleton variant="text" className="h-9 w-full rounded-xl" animation="shimmer" />
    <Skeleton variant="text" className="h-9 w-5/6 rounded-xl" animation="shimmer" />
  </div>
);

const SelectInputLoadMoreSkeleton = () => (
  <div className="px-2 py-1.5" aria-busy aria-label="Loading more options">
    <Skeleton variant="text" className="h-9 w-full rounded-xl" animation="shimmer" />
  </div>
);

interface SelectInputListItemProps {
  option: SelectOption;
  selected: boolean;
  onSelect: (option: SelectOption) => void;
}

const SelectInputListItem = ({ option, selected, onSelect }: SelectInputListItemProps) => (
  <button
    type="button"
    role="option"
    aria-selected={selected}
    onMouseDown={(e) => e.preventDefault()}
    onClick={() => onSelect(option)}
    className="flex w-full items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer select-none outline-none text-left text-gray-900 hover:bg-gray-50 focus-visible:bg-gray-50"
  >
    <span className="flex-1">{option.label}</span>
    {selected && (
      <span className="shrink-0 text-gray-700">
        <CheckIcon />
      </span>
    )}
  </button>
);

interface SelectInputListDropdownProps {
  listId: string;
  listScrollRef: React.RefObject<HTMLDivElement | null>;
  coords: SelectListCoords;
  listPanelClassName: string;
  listHeading?: string;
  showOptionsSkeleton: boolean;
  options: SelectOption[];
  emptyMessage?: string;
  currentValue: string;
  isLoadingMore: boolean;
  onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
  onSelectOption: (option: SelectOption) => void;
}

const SelectInputListDropdown = ({
  listId,
  listScrollRef,
  coords,
  listPanelClassName,
  listHeading,
  showOptionsSkeleton,
  options,
  emptyMessage = 'No results',
  currentValue,
  isLoadingMore,
  onScroll,
  onSelectOption,
}: SelectInputListDropdownProps) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      id={listId}
      ref={listScrollRef}
      role="listbox"
      onScroll={onScroll}
      style={{
        position: 'fixed',
        top: coords.top,
        left: coords.left,
        width: coords.width,
        maxHeight: coords.maxHeight,
      }}
      className={listPanelClassName}
    >
      {listHeading && (
        <p className="px-3 pt-1 pb-2 text-[10px] font-medium text-gray-400 uppercase tracking-wide">
          {listHeading}
        </p>
      )}
      {showOptionsSkeleton ? (
        <SelectInputOptionsSkeleton />
      ) : options.length === 0 ? (
        <p className="px-3 py-2.5 text-sm text-gray-400">{emptyMessage}</p>
      ) : (
        <>
          {options.map((opt) => (
            <SelectInputListItem
              key={opt.value}
              option={opt}
              selected={currentValue === opt.value}
              onSelect={onSelectOption}
            />
          ))}
          {isLoadingMore && <SelectInputLoadMoreSkeleton />}
        </>
      )}
    </div>,
    document.body
  );
};

export const SelectInput = ({
  label,
  size = 'md',
  error,
  leftElement,
  options = [],
  filterOptions = true,
  filterOption = defaultFilterSelectOption,
  placeholder,
  listHeading,
  showChevron = true,
  shortcutHint,
  shortcutFocus,
  value: valueProp,
  onChange,
  disabled = false,
  isLoading = false,
  isLoadingMore = false,
  className = '',
  searchDebounceMs = 0,
  parseOptions = defaultParseSelectOptions,
  listClassName,
}: SelectInputProps) => {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const blurCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const parseOptionsRef = useRef(parseOptions);
  parseOptionsRef.current = parseOptions;
  const anchorRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef<HTMLDivElement>(null);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const queryRef = useRef('');
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(valueProp ?? '');
  /** Viewport-fixed coordinates for the portaled option list (avoids parent overflow + scroll growth). */
  const [listCoords, setListCoords] = useState<SelectListCoords | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const isControlled = valueProp !== undefined;
  const currentValue = isControlled ? valueProp : internalValue;

  const listOptions = useMemo(() => {
    if (!filterOptions) return options;

    const filtered = options.filter((opt) => filterOption(opt, query));

    if (!currentValue) return filtered;

    const selected = options.find((opt) => opt.value === currentValue);
    if (selected && !filtered.some((opt) => opt.value === currentValue)) {
      return [selected, ...filtered];
    }

    return filtered;
  }, [options, query, filterOptions, filterOption, currentValue]);

  const handleListScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (!isLoadingMore) return;
      const el = e.currentTarget;
      if (
        el.scrollHeight - el.scrollTop - el.clientHeight <
        REMOTE_SCROLL_LOAD_THRESHOLD_PX
      ) {
        // void loadMoreRemote();
      }
    },
    [isLoadingMore]
  );

  const clearBlurClose = useCallback(() => {
    if (blurCloseRef.current !== null) {
      clearTimeout(blurCloseRef.current);
      blurCloseRef.current = null;
    }
  }, []);

  const clearSearchDebounce = useCallback(() => {
    if (searchDebounceRef.current !== null) {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
    setIsSearching(false);
  }, []);

  const flushSearchDebounce = useCallback(() => {
    if (searchDebounceRef.current === null) return;
    clearSearchDebounce();
    onChangeRef.current?.(queryRef.current);
  }, [clearSearchDebounce]);

  useEffect(() => () => {
    clearBlurClose();
    clearSearchDebounce();
  }, [clearBlurClose, clearSearchDebounce]);

  useEffect(() => {
    if (disabled) setInputFocused(false);
  }, [disabled]);

  useEffect(() => {
    if (!isControlled || valueProp === undefined) return;
    setInternalValue(valueProp);
  }, [valueProp, isControlled]);

  useKeyboardShortcut(
    shortcutFocus,
    () => {
      inputRef.current?.focus();
    },
    {
      enabled: !disabled && shortcutFocus != null,
      ignoreWhenFocusWithin: inputRef,
      skipIfFocusInOtherEditable: true,
      preventDefault: true,
    }
  );

  const updateListPosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor || !open) return;
    const rect = anchor.getBoundingClientRect();
    const gap = 8;
    const pad = 8;
    const maxCssPx = 240;
    const spaceBelow = window.innerHeight - rect.bottom - gap - pad;
    const maxH = Math.min(maxCssPx, Math.max(80, spaceBelow));

    setListCoords({
      top: rect.bottom + gap,
      left: rect.left,
      width: rect.width,
      maxHeight: maxH,
    });
  }, [open]);

  useLayoutEffect(() => {
    if (!open || disabled) {
      setListCoords(null);
      return;
    }
    updateListPosition();
    const handler = () => updateListPosition();
    window.addEventListener('resize', handler);
    document.addEventListener('scroll', handler, true);
    return () => {
      window.removeEventListener('resize', handler);
      document.removeEventListener('scroll', handler, true);
    };
  }, [open, disabled, updateListPosition]);

  useLayoutEffect(() => {
    if (!open || disabled) return;
    updateListPosition();
  }, [open, disabled, updateListPosition]);

  const selectOption = (opt: SelectOption) => {
    clearBlurClose();
    clearSearchDebounce();
    setIsSearching(false);
    setInternalValue(opt.value);
    setQuery(opt.label);
    queryRef.current = opt.label;
    onChange?.(opt.value);
    setOpen(false);
  };

  const handleFocus = () => {
    if (disabled) return;
    setInputFocused(true);
    clearBlurClose();
    setOpen(true);
  };

  const handleBlur = () => {
    setInputFocused(false);
    flushSearchDebounce();
    blurCloseRef.current = setTimeout(() => {
      setOpen(false);
      blurCloseRef.current = null;
    }, BLUR_CLOSE_MS);
  };

  const hasShortcutHint =
    shortcutHint != null &&
    shortcutHint !== false &&
    (typeof shortcutHint !== 'string' || shortcutHint.length > 0);

  const showShortcutHint = hasShortcutHint && !inputFocused;

  const rightChrome =
    showChevron || showShortcutHint ? (
      <span className="flex items-center gap-2 shrink-0">
        {showShortcutHint && (
          <span
            className="pointer-events-none select-none text-[11px] font-medium tabular-nums text-gray-400 tracking-wide"
            aria-hidden
          >
            {shortcutHint}
          </span>
        )}
        {showChevron && (
          <span
            className={`text-gray-400 transition-transform duration-200 inline-flex ${open ? 'rotate-180' : ''}`}
            aria-hidden
          >
            <ChevronDownIcon />
          </span>
        )}
      </span>
    ) : undefined;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setQuery(next);
    queryRef.current = next;

    if (searchDebounceMs <= 0) {
      setIsSearching(false);
      onChangeRef.current?.(next);
      return;
    }

    clearSearchDebounce();
    setIsSearching(true);
    searchDebounceRef.current = setTimeout(() => {
      setIsSearching(false);
      searchDebounceRef.current = null;
      onChangeRef.current?.(queryRef.current);
    }, searchDebounceMs);
  };

  return (
    <div ref={anchorRef} className={className.trim() || undefined}>
      <Input
        label={label}
        size={size}
        error={error}
        leftElement={leftElement}
        inputRef={inputRef}
        placeholder={placeholder}
        disabled={disabled}
        value={query}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.preventDefault();
            clearBlurClose();
            setOpen(false);
          }
        }}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        rightElement={rightChrome}
      />

      {open && !disabled && listCoords && (
        <SelectInputListDropdown
          listId={listId}
          listScrollRef={listScrollRef}
          coords={listCoords}
          listPanelClassName={listClassName ?? DEFAULT_LIST_PANEL_CLASS}
          listHeading={listHeading}
          showOptionsSkeleton={(isLoading && open) || isSearching}
          options={listOptions}
          currentValue={currentValue}
          isLoadingMore={isLoadingMore}
          onScroll={handleListScroll}
          onSelectOption={selectOption}
        />
      )}
    </div>
  );
};
