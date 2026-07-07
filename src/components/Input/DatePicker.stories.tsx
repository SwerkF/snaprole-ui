import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DatePicker } from './DatePicker';

const UserIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const meta: Meta<typeof DatePicker> = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480, padding: 32 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {
  args: {
    label: 'Date of birth',
  },
};

export const WithLeftElement: Story = {
  args: {
    label: 'Date of birth',
    leftElement: <UserIcon />,
  },
};

export const WithValue: Story = {
  args: {
    label: 'Date of birth',
    defaultValue: '1990-06-15',
    leftElement: <UserIcon />,
  },
};

export const WithError: Story = {
  args: {
    label: 'Date of birth',
    defaultValue: '2020-01-01',
    leftElement: <UserIcon />,
    error: 'You must be at least 18 years old.',
  },
};

export const Small: Story = {
  args: {
    label: 'Date of birth',
    size: 'sm',
    leftElement: <UserIcon />,
  },
};

export const Large: Story = {
  args: {
    label: 'Date of birth',
    size: 'lg',
    leftElement: <UserIcon />,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Date of birth',
    defaultValue: '1990-06-15',
    leftElement: <UserIcon />,
    disabled: true,
  },
};

export const MinMax: Story = {
  args: {
    label: 'Availability date',
    min: new Date().toISOString().split('T')[0],
    max: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
  },
};
