import React from 'react';

export type SkeletonVariant = 'text' | 'circular' | 'rounded';

/** `pulse`: Tailwind opacity pulse. `shimmer`: moving highlight (requires bundled `index.css`). */
export type SkeletonAnimation = 'pulse' | 'shimmer';

const variantClass: Record<SkeletonVariant, string> = {
  /** Single line; use `className` to set width (e.g. `w-2/3`, `w-32`). */
  text: 'h-4 w-full min-w-0 rounded-md',
  /** Avatar / icon; default 40×40. Override with `className` (e.g. `h-12 w-12`). */
  circular: 'h-10 w-10 shrink-0 rounded-full',
  /** Card / field block; override height/width with `className` as needed. */
  rounded: 'h-20 w-full min-w-0 rounded-2xl',
};

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Layout preset. Default: `rounded`. */
  variant?: SkeletonVariant;
  /**
   * Loading motion: soft pulse (default) or sliding shimmer.
   * Both respect `prefers-reduced-motion` when using the library stylesheet.
   */
  animation?: SkeletonAnimation;
}

/**
 * Placeholder block while content loads. Use `className` for exact dimensions
 * (e.g. match `Input` height or a thumbnail).
 * When you need an accessible name, set `aria-label`; otherwise the block is `aria-hidden`.
 */
export const Skeleton = ({
  variant = 'rounded',
  animation = 'pulse',
  className = '',
  'aria-label': ariaLabel,
  ...rest
}: SkeletonProps) => {
  const decorative = ariaLabel == null || ariaLabel === '';
  const motionPulse =
    animation === 'pulse'
      ? 'bg-gray-200 animate-pulse motion-reduce:animate-none'
      : '';
  const motionShimmer = animation === 'shimmer' ? 'skeleton-shimmer' : '';

  return (
    <div
      role={decorative ? undefined : 'status'}
      aria-busy={decorative ? undefined : true}
      aria-label={decorative ? undefined : ariaLabel}
      aria-hidden={decorative ? true : undefined}
      className={`box-border ${motionPulse} ${motionShimmer} ${variantClass[variant]} ${className}`.trim()}
      {...rest}
    />
  );
};
