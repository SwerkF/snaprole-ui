import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DropdownMenu, DropdownTrigger, DropdownItem, DropdownSeparator, DropdownLabel } from './Dropdown';
import type { ApiError } from '../../lib/request';

const ProfileIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

const BillingIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const TeamIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const LogOutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const ChevronRightIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 18l6-6-6-6" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const meta: Meta<typeof DropdownMenu> = {
  title: 'Components/Dropdown',
  component: DropdownMenu,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ minHeight: 300, padding: 48, display: 'flex', alignItems: 'flex-start' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof DropdownMenu>;

export const Default: Story = {
  render: () => (
    <DropdownMenu trigger={<DropdownTrigger>Open menu <ChevronDownIcon /></DropdownTrigger>}>
      <DropdownItem icon={<ProfileIcon />}>Profile</DropdownItem>
      <DropdownItem icon={<SettingsIcon />}>Settings</DropdownItem>
      <DropdownItem icon={<BillingIcon />}>Billing</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={<LogOutIcon />} destructive>Sign out</DropdownItem>
    </DropdownMenu>
  ),
};

export const WithGroups: Story = {
  render: () => (
    <DropdownMenu trigger={<DropdownTrigger>Account <ChevronDownIcon /></DropdownTrigger>}>
      <DropdownLabel>Account</DropdownLabel>
      <DropdownItem icon={<ProfileIcon />}>Profile</DropdownItem>
      <DropdownItem icon={<SettingsIcon />} rightElement={<ChevronRightIcon />}>Settings</DropdownItem>
      <DropdownSeparator />
      <DropdownLabel>Workspace</DropdownLabel>
      <DropdownItem icon={<TeamIcon />}>Team members</DropdownItem>
      <DropdownItem icon={<BillingIcon />}>Billing</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={<LogOutIcon />} destructive>Sign out</DropdownItem>
    </DropdownMenu>
  ),
};

export const WithCustomContent: Story = {
  render: () => (
    <DropdownMenu trigger={<DropdownTrigger>Options <ChevronDownIcon /></DropdownTrigger>}>
      <div className="px-3 py-2.5 border-b border-gray-100 mb-1">
        <p className="text-xs text-gray-400">Signed in as</p>
        <p className="text-sm font-semibold text-gray-900 truncate">hello@snaprole.com</p>
      </div>
      <DropdownItem icon={<ProfileIcon />}>Profile</DropdownItem>
      <DropdownItem icon={<SettingsIcon />}>Settings</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={<LogOutIcon />} destructive>Sign out</DropdownItem>
    </DropdownMenu>
  ),
};

export const WithDisabled: Story = {
  render: () => (
    <DropdownMenu trigger={<DropdownTrigger>Open menu <ChevronDownIcon /></DropdownTrigger>}>
      <DropdownItem icon={<ProfileIcon />}>Profile</DropdownItem>
      <DropdownItem icon={<TeamIcon />} disabled>Invite team (Pro only)</DropdownItem>
      <DropdownItem icon={<BillingIcon />}>Billing</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={<LogOutIcon />} destructive>Sign out</DropdownItem>
    </DropdownMenu>
  ),
};

export const AlignEnd: Story = {
  render: () => (
    <div style={{ marginLeft: 'auto' }}>
      <DropdownMenu trigger={<DropdownTrigger>Aligned end <ChevronDownIcon /></DropdownTrigger>} align="end">
        <DropdownItem icon={<ProfileIcon />}>Profile</DropdownItem>
        <DropdownItem icon={<SettingsIcon />}>Settings</DropdownItem>
        <DropdownSeparator />
        <DropdownItem icon={<LogOutIcon />} destructive>Sign out</DropdownItem>
      </DropdownMenu>
    </div>
  ),
};

export const MatchTriggerWidth: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <DropdownMenu
        trigger={
          <DropdownTrigger className="w-full justify-between">
            Select option <ChevronDownIcon />
          </DropdownTrigger>
        }
        matchTriggerWidth
      >
        <DropdownItem>Option A</DropdownItem>
        <DropdownItem>Option B</DropdownItem>
        <DropdownItem>Option C</DropdownItem>
      </DropdownMenu>
    </div>
  ),
};

/**
 * The sign-out item calls `apiRequest` when selected: GET /__proxy
 *
 * - Set `parseJson: false` because the page is HTML, not JSON. With the default
 *   `parseJson: true`, `apiRequest` would return a ParseError after a successful HTTP response.
 * - /__proxy is a local Storybook proxy route (configured in .storybook/main.ts) that forwards
 *   to STORYBOOK_PROXY_TARGET (default: https://example.com), so the browser call stays same-origin.
 */
export const SignOutWithApi: Story = {
  render: () => {
    const [last, setLast] = useState<string>('Open the menu and choose “Sign out (demo API)”.');
    return (
      <div>
        <DropdownMenu trigger={<DropdownTrigger>Account <ChevronDownIcon /></DropdownTrigger>}>
          <DropdownItem icon={<ProfileIcon />}>Profile</DropdownItem>
          <DropdownItem icon={<SettingsIcon />}>Settings</DropdownItem>
          <DropdownSeparator />
          <DropdownItem
            icon={<LogOutIcon />}
            destructive
            url="/__proxy"
            requestOptions={{
              method: 'GET',
              parseJson: false,
              baseUrl: window.location.origin,
            }}
            onSuccess={(res) => {
              setLast(`Success: HTTP ${res.status} (raw Response in res.data — see console)`);
              console.log('apiRequest success', res);
            }}
            onApiError={(err: ApiError) => {
              setLast(`${err.name}: ${err.message}`);
              console.error('apiRequest error', err);
            }}
          >
            Sign out (demo API)
          </DropdownItem>
        </DropdownMenu>
        <p
          style={{
            marginTop: 16,
            fontSize: 13,
            color: '#666',
            lineHeight: 1.5,
            maxWidth: 360,
          }}
        >
          {last}
        </p>
      </div>
    );
  },
};
