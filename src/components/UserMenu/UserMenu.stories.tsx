import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { UserMenu } from './UserMenu';

const ProfileIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const BillingIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const LogOutIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const defaultItems = [
  { label: 'Profile', icon: <ProfileIcon /> },
  { label: 'Settings', icon: <SettingsIcon /> },
  { label: 'Billing', icon: <BillingIcon /> },
  { label: 'Sign out', icon: <LogOutIcon />, destructive: true },
];

const groupedItems = [
  {
    label: 'Account',
    items: [
      { label: 'Profile', icon: <ProfileIcon /> },
      { label: 'Settings', icon: <SettingsIcon /> },
    ],
  },
  {
    label: 'Billing',
    items: [
      { label: 'Billing', icon: <BillingIcon /> },
    ],
  },
  {
    items: [
      { label: 'Sign out', icon: <LogOutIcon />, destructive: true },
    ],
  },
];

const meta: Meta<typeof UserMenu> = {
  title: 'Components/UserMenu',
  component: UserMenu,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, padding: 32 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof UserMenu>;

export const Default: Story = {
  args: {
    name: 'Ye',
    role: 'Developer',
    avatarSrc: 'https://i.pravatar.cc/150?img=12',
    items: defaultItems,
  },
};

export const WithGroups: Story = {
  args: {
    name: 'Kanye West',
    role: 'Creative Director',
    avatarSrc: 'https://i.pravatar.cc/150?img=12',
    groups: groupedItems,
  },
};

export const Initials: Story = {
  args: {
    name: 'Kanye West',
    role: 'Developer',
    items: defaultItems,
  },
};

export const NoRole: Story = {
  args: {
    name: 'Ye',
    avatarSrc: 'https://i.pravatar.cc/150?img=12',
    items: defaultItems,
  },
};

export const Small: Story = {
  args: {
    name: 'Ye',
    role: 'Developer',
    avatarSrc: 'https://i.pravatar.cc/150?img=12',
    size: 'sm',
    items: defaultItems,
  },
};

export const Large: Story = {
  args: {
    name: 'Ye',
    role: 'Developer',
    avatarSrc: 'https://i.pravatar.cc/150?img=12',
    size: 'lg',
    items: defaultItems,
  },
};

export const WithDisabledItem: Story = {
  args: {
    name: 'Ye',
    role: 'Developer',
    avatarSrc: 'https://i.pravatar.cc/150?img=12',
    items: [
      { label: 'Profile', icon: <ProfileIcon /> },
      { label: 'Settings', icon: <SettingsIcon />, disabled: true },
      { label: 'Sign out', icon: <LogOutIcon />, destructive: true },
    ],
  },
};
