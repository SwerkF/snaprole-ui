import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 480, padding: 32 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    children: 'Log In',
    variant: 'primary',
    fullWidth: true,
  },
};

export const Secondary: Story = {
  args: {
    children: 'Cancel',
    variant: 'secondary',
    fullWidth: true,
  },
};

export const Danger: Story = {
  args: {
    children: 'Delete account',
    variant: 'danger',
    fullWidth: true,
  },
};

export const Success: Story = {
  args: {
    children: 'Confirm',
    variant: 'success',
    fullWidth: true,
  },
};

export const Info: Story = {
  args: {
    children: 'Learn more',
    variant: 'info',
    fullWidth: true,
  },
};

export const Small: Story = {
  args: {
    children: 'Log In',
    variant: 'primary',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    children: 'Log In',
    variant: 'primary',
    size: 'lg',
    fullWidth: true,
  },
};

export const Disabled: Story = {
  args: {
    children: 'Log In',
    variant: 'primary',
    fullWidth: true,
    disabled: true,
  },
};

export const Loading: Story = {
  args: {
    children: 'Log In',
    variant: 'primary',
    fullWidth: true,
    isLoading: true,
  },
};
