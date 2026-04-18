import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import * as Radix from '@radix-ui/react-dropdown-menu';
import gsap from 'gsap';

export type DatePickerSize = 'sm' | 'md' | 'lg';

const sizeConfig: Record<DatePickerSize, {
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

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const DAY_NAMES = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonthMondayBased(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return (day + 6) % 7;
}

function generateCalendarDays(year: number, month: number): (number | null)[] {
  const firstDay = getFirstDayOfMonthMondayBased(year, month);
  const daysInMonth = getDaysInMonth(year, month);
  const days: (number | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);
  while (days.length % 7 !== 0) days.push(null);
  return days;
}

function formatDisplay(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

function parseISO(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
}

function toISO(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function isDayDisabled(day: number, viewYear: number, viewMonth: number, min?: string, max?: string): boolean {
  const d = new Date(viewYear, viewMonth, day);
  if (min) { const p = parseISO(min); if (d < new Date(p.year, p.month - 1, p.day)) return true; }
  if (max) { const p = parseISO(max); if (d > new Date(p.year, p.month - 1, p.day)) return true; }
  return false;
}

const CalendarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="3" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18l6-6-6-6" />
  </svg>
);

export interface DatePickerProps {
  label?: string;
  size?: DatePickerSize;
  error?: string;
  leftElement?: React.ReactElement;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  className?: string;
}

export const DatePicker = ({
  label,
  size = 'md',
  error,
  leftElement,
  value,
  defaultValue,
  onChange,
  min,
  max,
  disabled = false,
  className = '',
}: DatePickerProps) => {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(defaultValue ?? '');

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value! : internalValue;
  const hasValue = currentValue !== '';
  const isFloating = isOpen || hasValue;
  const s = sizeConfig[size];

  const [viewYear, setViewYear] = useState(() => {
    const base = (defaultValue ?? '') || (min ?? '');
    if (base) return parseISO(base).year;
    return new Date().getFullYear();
  });

  const [viewMonth, setViewMonth] = useState(() => {
    const base = (defaultValue ?? '') || (min ?? '');
    if (base) return parseISO(base).month - 1;
    return new Date().getMonth();
  });

  const contentRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const today = new Date();
  const todayY = today.getFullYear();
  const todayM = today.getMonth();
  const todayD = today.getDate();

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

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1); }
    else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1); }
    else setViewMonth((m) => m + 1);
  };

  const selectDay = (day: number) => {
    const iso = toISO(viewYear, viewMonth, day);
    if (!isControlled) setInternalValue(iso);
    onChange?.(iso);
    setIsOpen(false);
  };

  const calendarDays = generateCalendarDays(viewYear, viewMonth);

  const selectedParsed = hasValue ? parseISO(currentValue) : null;
  const isSelected = (day: number) =>
    selectedParsed !== null &&
    selectedParsed.day === day &&
    selectedParsed.month - 1 === viewMonth &&
    selectedParsed.year === viewYear;

  const isToday = (day: number) =>
    day === todayD && viewMonth === todayM && viewYear === todayY;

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
            aria-label={label ?? 'Pick a date'}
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
              {hasValue && (
                <span
                  className={`absolute inset-0 flex text-gray-900 font-semibold tabular-nums ${s.valueText} ${
                    label && isFloating ? `items-start ${s.valuePt}` : 'items-center'
                  }`}
                >
                  {formatDisplay(currentValue)}
                </span>
              )}
            </div>

            <span className="shrink-0 text-gray-400">
              <CalendarIcon />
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
            onKeyDown={(e) => {
              if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.stopPropagation();
              }
            }}
            className="z-50 rounded-2xl border border-gray-200 bg-white shadow-sm p-3 w-(--radix-dropdown-menu-trigger-width) min-w-72"
          >
            {/* Month / Year navigation */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={prevMonth}
                className="size-7 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeftIcon />
              </button>
              <span className="text-sm font-semibold text-gray-900">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                className="size-7 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition-colors"
                aria-label="Next month"
              >
                <ChevronRightIcon />
              </button>
            </div>

            {/* Day name headers */}
            <div className="grid grid-cols-7 mb-1">
              {DAY_NAMES.map((d) => (
                <div
                  key={d}
                  className="flex items-center justify-center h-8 text-[11px] font-medium text-gray-400"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-y-0.5">
              {calendarDays.map((day, i) => {
                if (day === null) return <div key={i} />;
                const sel = isSelected(day);
                const tod = isToday(day);
                const dis = isDayDisabled(day, viewYear, viewMonth, min, max);
                return (
                  <div key={i} className="flex items-center justify-center">
                    <button
                      type="button"
                      disabled={dis}
                      onClick={() => selectDay(day)}
                      className={`size-8 rounded-full text-sm flex items-center justify-center transition-colors tabular-nums ${
                        sel
                          ? 'bg-gray-900 text-white font-semibold'
                          : dis
                            ? 'text-gray-300 cursor-not-allowed'
                            : tod
                              ? 'text-[#FA8112] font-bold hover:bg-orange-50'
                              : 'text-gray-700 hover:bg-gray-100 font-medium'
                      }`}
                    >
                      {day}
                    </button>
                  </div>
                );
              })}
            </div>
          </Radix.Content>
        </Radix.Portal>
      </Radix.Root>

      {error && (
        <p className={`mt-1.5 text-red-500 pl-5 ${s.errorText}`}>{error}</p>
      )}
    </div>
  );
};
