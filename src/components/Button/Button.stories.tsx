import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import type { ApiError } from '../../lib/request';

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

/**
 * Calls `apiRequest` when clicked: GET /__proxy
 *
 * - Set `parseJson: false` because the page is HTML, not JSON. With the default
 *   `parseJson: true`, `apiRequest` would return a ParseError after a successful HTTP response.
 * - /__proxy is a local Storybook proxy route (configured in .storybook/main.ts) that forwards
 *   to STORYBOOK_PROXY_TARGET (default: https://example.com), so the browser call stays same-origin.
 */
export const FetchExampleCom: Story = {
  render: () => {
    const [last, setLast] = useState<string>('Click the button to fetch.');
    return (
      <div>
        <Button
          variant="primary"
          fullWidth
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
          onError={(err: ApiError) => {
            setLast(`${err.name}: ${err.message}`);
            console.error('apiRequest error', err);
          }}
        >
          Fetch example.com
        </Button>
        <p
          style={{
            marginTop: 16,
            fontSize: 13,
            color: '#666',
            lineHeight: 1.5,
          }}
        >
          {last}
        </p>
      </div>
    );
  },
};
