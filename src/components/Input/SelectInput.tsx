import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { KeyboardShortcut } from '../../lib/keyboardShortcut';
import { useKeyboardShortcut } from '../../lib/useKeyboardShortcut';
import {
  apiRequest,
  type ApiError,
  type ApiResponse,
  type RequestOptions,
} from '../../lib/request';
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

export interface SelectInputProps<TBody = unknown, TResponse = unknown> {
  label?: string;
  size?: SelectSize;
  error?: string;
  leftElement?: React.ReactElement;
  /**
   * Local options when not using `optionsUrl`. Ignored when `optionsUrl` is set (use API-only options).
   */
  options?: SelectOption[];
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
   * When set, options come only from `apiRequest` (same pattern as `Button`’s `url`).
   * The `options` prop is ignored. Search is debounced and sent as `searchParam`.
   */
  optionsUrl?: string;
  /** Passed through to `apiRequest` (method, headers, body, baseUrl, parseJson, …). */
  optionsRequestOptions?: RequestOptions<TBody>;
  /** Query param name for the debounced search string. Default: `q`. */
  searchParam?: string;
  /** Debounce before calling `optionsUrl` after typing (ms). Default: 300. */
  searchDebounceMs?: number;
  /** Map JSON response body to options. Default: {@link defaultParseSelectOptions}. */
  parseOptions?: (data: unknown) => SelectOption[];
  /**
   * When using `optionsUrl`, use this for wrapped APIs (e.g. `{ items, total }`).
   * If `hasMore` is omitted, it defaults to `options.length >= optionsPageSize`.
   */
  parseOptionsResponse?: (data: unknown) => {
    options: SelectOption[];
    hasMore?: boolean;
  };
  /** Sent as `limitParam` for paginated `optionsUrl` requests. Default: 50. */
  optionsPageSize?: number;
  /** Query param for result offset (next page). Default: `offset`. */
  offsetParam?: string;
  /** Query param for page size. Default: `limit`. */
  limitParam?: string;
  /**
   * Classes for the options panel (rendered in a `document.body` portal, `position: fixed`).
   * Defaults include border/shadow and `max-h-60 overflow-y-auto`. Override for height/z-index.
   */
  listClassName?: string;
  onOptionsSuccess?: (res: ApiResponse<TResponse>) => void;
  onOptionsApiError?: (err: ApiError) => void;
}

const BLUR_CLOSE_MS = 180;
/** Distance from bottom of the option list to trigger loading the next remote page. */
const REMOTE_SCROLL_LOAD_THRESHOLD_PX = 56;

export const SelectInput = ({
  label,
  size = 'md',
  error,
  leftElement,
  options = [],
  placeholder,
  listHeading,
  showChevron = true,
  shortcutHint,
  shortcutFocus,
  value: valueProp,
  onChange,
  disabled = false,
  className = '',
  optionsUrl,
  optionsRequestOptions,
  searchParam = 'q',
  searchDebounceMs = 300,
  parseOptions = defaultParseSelectOptions,
  parseOptionsResponse,
  optionsPageSize = 5,
  offsetParam = 'offset',
  limitParam = 'limit',
  listClassName,
  onOptionsSuccess,
  onOptionsApiError,
}: SelectInputProps) => {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const blurCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const optionsRequestOptionsRef = useRef(optionsRequestOptions);
  optionsRequestOptionsRef.current = optionsRequestOptions;
  const parseOptionsRef = useRef(parseOptions);
  parseOptionsRef.current = parseOptions;
  const onOptionsSuccessRef = useRef(onOptionsSuccess);
  onOptionsSuccessRef.current = onOptionsSuccess;
  const onOptionsApiErrorRef = useRef(onOptionsApiError);
  onOptionsApiErrorRef.current = onOptionsApiError;
  const parseOptionsResponseRef = useRef(parseOptionsResponse);
  parseOptionsResponseRef.current = parseOptionsResponse;

  const searchGenerationRef = useRef(0);
  const anchorRef = useRef<HTMLDivElement>(null);
  const listScrollRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(valueProp ?? '');
  const [remoteOptions, setRemoteOptions] = useState<SelectOption[]>([]);
  const [remoteLoading, setRemoteLoading] = useState(false);
  const [remoteLoadingMore, setRemoteLoadingMore] = useState(false);
  const [remoteHasMore, setRemoteHasMore] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  /** Viewport-fixed coordinates for the portaled option list (avoids parent overflow + scroll growth). */
  const [listCoords, setListCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  const isControlled = valueProp !== undefined;
  const currentValue = isControlled ? valueProp : internalValue;

  const remoteOptionsRef = useRef(remoteOptions);
  remoteOptionsRef.current = remoteOptions;

  const resolveRemotePage = useCallback((data: unknown): { options: SelectOption[]; hasMore: boolean } => {
    const custom = parseOptionsResponseRef.current;
    if (custom) {
      const r = custom(data);
      return {
        options: r.options,
        hasMore: r.hasMore ?? r.options.length >= optionsPageSize,
      };
    }
    const opts = parseOptionsRef.current(data);
    return { options: opts, hasMore: opts.length >= optionsPageSize };
  }, [optionsPageSize]);

  const loadMoreRemote = useCallback(async () => {
    if (!optionsUrl) return;
    if (!remoteHasMore || remoteLoading || remoteLoadingMore) return;

    const gen = searchGenerationRef.current;
    const offset = remoteOptionsRef.current.length;

    setRemoteLoadingMore(true);

    const ro = optionsRequestOptionsRef.current;
    const params = {
      ...(ro?.params ?? {}),
      [searchParam]: debouncedSearch,
      [offsetParam]: offset,
      [limitParam]: optionsPageSize,
    };

    try {
      const result = await apiRequest(optionsUrl, {
        ...ro,
        params,
      });

      if (gen !== searchGenerationRef.current) return;

      if (result.ok) {
        const page = resolveRemotePage(result.data);
        const prev = remoteOptionsRef.current;
        const seen = new Set(prev.map((o) => o.value));
        const next: SelectOption[] = [...prev];
        let added = 0;
        for (const o of page.options) {
          if (!seen.has(o.value)) {
            seen.add(o.value);
            next.push(o);
            added++;
          }
        }
        setRemoteOptions(next);
        /**
         * APIs that ignore `offset`/`limit` may return the same page again; dedupe yields 0 new rows
         * but `hasMore` from length>=pageSize would stay true forever. Stop when nothing new arrives.
         */
        const stillMore =
          added > 0 && page.hasMore && page.options.length > 0;
        setRemoteHasMore(stillMore);
        onOptionsSuccessRef.current?.(result as ApiResponse<unknown>);
      } else if (result.name !== 'AbortError') {
        onOptionsApiErrorRef.current?.(result);
      }
    } finally {
      if (gen === searchGenerationRef.current) {
        setRemoteLoadingMore(false);
      }
    }
  }, [
    optionsUrl,
    remoteHasMore,
    remoteLoading,
    remoteLoadingMore,
    debouncedSearch,
    searchParam,
    offsetParam,
    limitParam,
    optionsPageSize,
    resolveRemotePage,
  ]);

  const scrollGuardRef = useRef({
    remoteMode: false,
    remoteLoading: false,
    remoteLoadingMore: false,
    remoteHasMore: false,
  });
  scrollGuardRef.current = {
    remoteMode: Boolean(optionsUrl),
    remoteLoading,
    remoteLoadingMore,
    remoteHasMore,
  };

  const handleListScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const g = scrollGuardRef.current;
      if (!g.remoteMode || g.remoteLoading || g.remoteLoadingMore || !g.remoteHasMore) return;
      const el = e.currentTarget;
      if (
        el.scrollHeight - el.scrollTop - el.clientHeight <
        REMOTE_SCROLL_LOAD_THRESHOLD_PX
      ) {
        void loadMoreRemote();
      }
    },
    [loadMoreRemote]
  );

  const clearBlurClose = useCallback(() => {
    if (blurCloseRef.current !== null) {
      clearTimeout(blurCloseRef.current);
      blurCloseRef.current = null;
    }
  }, []);

  useEffect(() => () => clearBlurClose(), [clearBlurClose]);

  useEffect(() => {
    if (disabled) setInputFocused(false);
  }, [disabled]);

  /** When remote mode turns on/off, reset remote state; sync search once when enabling. */
  useEffect(() => {
    if (!optionsUrl) {
      setDebouncedSearch('');
      setRemoteOptions([]);
      setRemoteError(null);
      setRemoteLoading(false);
      setRemoteLoadingMore(false);
      setRemoteHasMore(false);
      return;
    }
    setDebouncedSearch(query.trim());
  }, [optionsUrl]);

  /** Debounced remote search param (skipped when not using `optionsUrl`). */
  useEffect(() => {
    if (!optionsUrl) return;
    const id = window.setTimeout(() => setDebouncedSearch(query.trim()), searchDebounceMs);
    return () => window.clearTimeout(id);
  }, [query, searchDebounceMs, optionsUrl]);

  useEffect(() => {
    if (!optionsUrl) return;

    searchGenerationRef.current += 1;
    const gen = searchGenerationRef.current;

    const ac = new AbortController();
    let active = true;

    setRemoteLoading(true);
    setRemoteLoadingMore(false);
    setRemoteError(null);

    const ro = optionsRequestOptionsRef.current;
    const params = {
      ...(ro?.params ?? {}),
      [searchParam]: debouncedSearch,
      [offsetParam]: 0,
      [limitParam]: optionsPageSize,
    };

    void (async () => {
      const result = await apiRequest(optionsUrl, {
        ...ro,
        signal: ac.signal,
        params,
      });

      if (!active || gen !== searchGenerationRef.current) return;

      setRemoteLoading(false);

      if (result.ok) {
        const page = resolveRemotePage(result.data);
        setRemoteOptions(page.options);
        setRemoteHasMore(page.hasMore);
        onOptionsSuccessRef.current?.(result);
      } else if (result.name !== 'AbortError') {
        setRemoteOptions([]);
        setRemoteHasMore(false);
        setRemoteError(result.message);
        onOptionsApiErrorRef.current?.(result);
      }
    })();

    return () => {
      active = false;
      ac.abort();
    };
  }, [
    optionsUrl,
    debouncedSearch,
    searchParam,
    offsetParam,
    limitParam,
    optionsPageSize,
    resolveRemotePage,
  ]);

  useEffect(() => {
    if (!isControlled || valueProp === undefined) return;
    setInternalValue(valueProp);
  }, [valueProp, isControlled]);

  /** Keep the input text aligned with the selected label when closed or when options resolve (remote). */
  useEffect(() => {
    if (valueProp === undefined) return;
    const list = optionsUrl ? remoteOptions : options;
    const labelMatch = list.find((o) => o.value === valueProp)?.label;
    if (!labelMatch) return;
    if (open) return;
    setQuery(labelMatch);
  }, [valueProp, optionsUrl, options, remoteOptions, open]);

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

  const effectiveOptions = useMemo(
    () => (optionsUrl ? remoteOptions : options),
    [optionsUrl, remoteOptions, options]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return effectiveOptions;
    return effectiveOptions.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q)
    );
  }, [effectiveOptions, query]);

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
  }, [
    open,
    disabled,
    filteredOptions.length,
    remoteLoading,
    remoteLoadingMore,
    remoteError,
    updateListPosition,
  ]);

  const selectOption = (opt: SelectOption) => {
    clearBlurClose();
    setInternalValue(opt.value);
    onChange?.(opt.value);
    setQuery(opt.label);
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

  const remoteMode = Boolean(optionsUrl);
  const showOptionsSkeleton = remoteMode && remoteLoading && open;

  const listPanelClassName =
    listClassName ??
    [
      'z-[10000] box-border',
      'rounded-2xl border border-gray-200 bg-white p-2 shadow-lg',
      'min-h-0 min-w-0 overflow-y-auto overscroll-contain touch-pan-y',
    ].join(' ');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setQuery(next);
    if (!remoteMode) {
      onChange?.(next);
    }
    const selectedOption = filteredOptions.find(
      (o) => o.label.toLowerCase() === next.toLowerCase()
    );
    if (selectedOption) setInternalValue(selectedOption.value);
    else if (!isControlled) setInternalValue('');
  };

  const listDropdown =
    typeof document !== 'undefined' &&
    open &&
    !disabled &&
    listCoords &&
    createPortal(
      <div
        id={listId}
        ref={listScrollRef}
        role="listbox"
        onScroll={handleListScroll}
        style={{
          position: 'fixed',
          top: listCoords.top,
          left: listCoords.left,
          width: listCoords.width,
          maxHeight: listCoords.maxHeight,
        }}
        className={listPanelClassName}
      >
        {listHeading && (
          <p className="px-3 pt-1 pb-2 text-[10px] font-medium text-gray-400 uppercase tracking-wide">
            {listHeading}
          </p>
        )}
        {showOptionsSkeleton ? (
          <div className="flex flex-col gap-2 px-2 py-3" aria-busy aria-label="Loading options">
            <Skeleton variant="text" className="h-9 w-full rounded-xl" animation="shimmer" />
            <Skeleton variant="text" className="h-9 w-full rounded-xl" animation="shimmer" />
            <Skeleton variant="text" className="h-9 w-5/6 rounded-xl" animation="shimmer" />
          </div>
        ) : remoteError ? (
          <p className="px-3 py-4 text-center text-sm text-red-500">{remoteError}</p>
        ) : filteredOptions.length === 0 ? (
          <p className="px-3 py-4 text-center text-sm text-gray-400">No matching options</p>
        ) : (
          <>
            {filteredOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={currentValue === opt.value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectOption(opt)}
                className="flex w-full items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer select-none outline-none text-left text-gray-900 hover:bg-gray-50 focus-visible:bg-gray-50"
              >
                <span className="flex-1">{opt.label}</span>
                {currentValue === opt.value && (
                  <span className="shrink-0 text-gray-700">
                    <CheckIcon />
                  </span>
                )}
              </button>
            ))}
            {remoteMode && remoteLoadingMore && remoteHasMore && (
              <div className="px-2 py-1.5" aria-busy aria-label="Loading more options">
                <Skeleton variant="text" className="h-9 w-full rounded-xl" animation="shimmer" />
              </div>
            )}
          </>
        )}
      </div>,
      document.body
    );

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

      {listDropdown}
    </div>
  );
};
