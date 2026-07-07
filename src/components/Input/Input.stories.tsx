import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const MailIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="4" />
    <path d="M2 7l10 7 10-7" />
  </svg>
);

const LockIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

const UserIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const CheckBadge = () => (
  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-green-500 text-white">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>
  </span>
);

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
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
type Story = StoryObj<typeof Input>;

export const Email: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    defaultValue: 'hello@shawkistudio.com',
    leftElement: <MailIcon />,
    rightElement: <CheckBadge />,
  },
};

export const Password: Story = {
  args: {
    label: 'Password',
    type: 'password',
    leftElement: <LockIcon />,
  },
};

export const Text: Story = {
  args: {
    label: 'Full name',
    type: 'text',
    leftElement: <UserIcon />,
  },
};

export const NoIcons: Story = {
  args: {
    label: 'Username',
    type: 'text',
  },
};

export const Small: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    size: 'sm',
    leftElement: <MailIcon />,
  },
};

export const Large: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    size: 'lg',
    leftElement: <MailIcon />,
    rightElement: <CheckBadge />,
  },
};

export const WithError: Story = {
  args: {
    label: 'Email address',
    type: 'email',
    defaultValue: 'notvalid',
    leftElement: <MailIcon />,
    error: 'Please enter a valid email address.',
  },
};

export const PasswordWithError: Story = {
  args: {
    label: 'Password',
    type: 'password',
    leftElement: <LockIcon />,
    error: 'Password must be at least 8 characters.',
  },
};

const roleSuggestions = ['Actor', 'Director', 'Producer', 'Cinematographer', 'Screenwriter'];

export const WithInlineAutocomplete: Story = {
  args: {
    label: 'Role',
    type: 'text',
    placeholder: 'Type a role, Tab to complete',
    autocompleteSuggestions: roleSuggestions,
    leftElement: <UserIcon />,
  },
};
