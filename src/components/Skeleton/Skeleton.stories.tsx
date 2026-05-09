import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './Skeleton';
import { Input } from '../Input/Input';
import { Button } from '../Button/Button';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['text', 'circular', 'rounded'],
    },
    animation: {
      control: { type: 'select' },
      options: ['pulse', 'shimmer'],
    },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480, padding: 32 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    variant: 'rounded',
  },
};

export const Text: Story = {
  args: {
    variant: 'text',
    className: 'max-w-xs',
  },
};

export const TextLines: Story = {
  render: () => (
    <div className="flex flex-col gap-3 w-full max-w-md">
      <Skeleton variant="text" className="w-3/4" />
      <Skeleton variant="text" />
      <Skeleton variant="text" className="w-5/6" />
    </div>
  ),
};

export const Circular: Story = {
  args: {
    variant: 'circular',
  },
};

export const CircularSizes: Story = {
  render: () => (
    <div className="flex items-end gap-4">
      <Skeleton variant="circular" className="h-8 w-8" />
      <Skeleton variant="circular" />
      <Skeleton variant="circular" className="h-14 w-14" />
    </div>
  ),
};

export const RoundedBlock: Story = {
  args: {
    variant: 'rounded',
    className: 'h-40',
  },
};

export const CardPlaceholder: Story = {
  render: () => (
    <div className="rounded-2xl border border-gray-200 p-4 max-w-sm flex gap-4">
      <Skeleton variant="circular" className="h-12 w-12 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-0.5">
        <Skeleton variant="text" className="h-3 w-24" />
        <Skeleton variant="text" className="h-3 w-full" />
        <Skeleton variant="text" className="h-3 w-4/5" />
      </div>
    </div>
  ),
};

/** Skeleton dimensions aligned with `Input` md field height for loading forms. */
export const BesideInputPattern: Story = {
  render: () => (
    <div className="flex flex-col gap-4 max-w-md">
      <div className="flex flex-col gap-2">
        <Skeleton variant="text" className="h-3 w-20" aria-label="Loading label" />
        <Skeleton variant="rounded" className="h-11 w-full rounded-2xl" aria-label="Loading field" />
      </div>
      <Input label="Loaded field" placeholder="Real input for comparison" />
    </div>
  ),
};

export const WithAccessibleLabel: Story = {
  args: {
    variant: 'text',
    className: 'max-w-xs',
    'aria-label': 'Loading content',
  },
};

export const InButtonRow: Story = {
  render: () => (
    <div className="flex flex-col gap-3 max-w-xs">
      <Skeleton variant="rounded" className="h-11 w-full rounded-full" />
      <Button variant="primary" fullWidth>
        Loaded button
      </Button>
    </div>
  ),
};

/** Pulse vs shimmer side by side (library `index.css` required for shimmer keyframes). */
export const PulseVsShimmer: Story = {
  render: () => (
    <div className="flex flex-col gap-6 w-full max-w-md">
      <div>
        <p className="text-xs font-medium text-gray-500 mb-2">animation=&quot;pulse&quot;</p>
        <Skeleton variant="rounded" animation="pulse" className="h-12 w-full" />
      </div>
      <div>
        <p className="text-xs font-medium text-gray-500 mb-2">animation=&quot;shimmer&quot;</p>
        <Skeleton variant="rounded" animation="shimmer" className="h-12 w-full" />
      </div>
    </div>
  ),
};

export const ShimmerCard: Story = {
  render: () => (
    <div className="rounded-2xl border border-gray-200 p-4 max-w-sm flex gap-4">
      <Skeleton variant="circular" animation="shimmer" className="h-12 w-12 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-3 pt-0.5">
        <Skeleton variant="text" animation="shimmer" className="h-3 w-24" />
        <Skeleton variant="text" animation="shimmer" className="h-3 w-full" />
        <Skeleton variant="text" animation="shimmer" className="h-3 w-4/5" />
      </div>
    </div>
  ),
};
