import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { LoadingIcons, type LoadingIconType } from './LoadingIcons';

const meta = {
  title: 'Components/LoadingIcons',
  component: LoadingIcons,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: { type: 'select' },
      options: [1, 2, 3, 4, 5, 6, 7, 8],
    },
    size: { control: { type: 'number', min: 8, max: 256, step: 4 } },
    color: { control: { type: 'color' } },
    speed: { control: { type: 'number', min: 0.1, max: 5, step: 0.1 } },
  },
  decorators: [
    (Story) => (
      <div
        style={{
          padding: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FF6700',
        }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LoadingIcons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    type: 1,
    size: 40,
    color: '#FF6700',
    speed: 1,
  },
};

export const Type1Spinner: Story = {
  args: { type: 1, size: 40, color: '#FF6700' },
};

export const Type2QuarterArc: Story = {
  args: { type: 2, size: 40, color: '#FF6700' },
};

export const Type3HalfArc: Story = {
  args: { type: 3, size: 40, color: '#FF6700' },
};

export const Type4ScalingBars: Story = {
  args: { type: 4, size: 40, color: '#FF6700' },
};

export const Type5BouncingBars: Story = {
  args: { type: 5, size: 40, color: '#FF6700' },
};

export const Type6PulsingBars: Story = {
  args: { type: 6, size: 40, color: '#FF6700' },
};

export const Type7FadingBars: Story = {
  args: { type: 7, size: 40, color: '#FF6700' },
};

export const Type8WaveBars: Story = {
  args: { type: 8, size: 40, color: '#FF6700' },
};

export const Small: Story = {
  args: { type: 1, size: 16, color: '#FF6700' },
};

export const Large: Story = {
  args: { type: 1, size: 96, color: '#FF6700' },
};

export const CustomColor: Story = {
  args: { type: 3, size: 64, color: '#3B82F6' },
};

export const Fast: Story = {
  args: { type: 2, size: 48, color: '#FF6700', speed: 3 },
};

export const Slow: Story = {
  args: { type: 2, size: 48, color: '#FF6700', speed: 0.4 },
};

export const InheritsTextColor: Story = {
  args: { type: 4, size: 40 },
  render: (args) => (
    <div style={{ color: '#10B981', display: 'flex', gap: 12, alignItems: 'center' }}>
      <LoadingIcons {...args} />
      <span>Color is inherited from parent text color</span>
    </div>
  ),
};

export const Gallery: Story = {
  args: { size: 48, color: '#FF6700', speed: 1 },
  render: (args) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 24,
        padding: 16,
      }}
    >
      {([1, 2, 3, 4, 5, 6, 7, 8] as LoadingIconType[]).map((t) => (
        <div
          key={t}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            padding: 16,
            border: '1px dashed rgba(255,255,255,0.15)',
            borderRadius: 8,
          }}
        >
          <LoadingIcons {...args} type={t} />
          <span style={{ color: '#777', fontSize: 12 }}>type={t}</span>
        </div>
      ))}
    </div>
  ),
};
