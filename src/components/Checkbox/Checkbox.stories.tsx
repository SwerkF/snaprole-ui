import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './Checkbox';

const meta: Meta<typeof Checkbox> = {
  title: 'Components/Checkbox',
  component: Checkbox,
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
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: {
    label: 'Remember me',
    hint: '(15 days)',
  },
};

export const Checked: Story = {
  args: {
    label: 'Remember me',
    hint: '(15 days)',
    defaultChecked: true,
  },
};

export const LabelOnly: Story = {
  args: {
    label: 'Accept terms and conditions',
  },
};

export const Small: Story = {
  args: {
    label: 'Remember me',
    hint: '(15 days)',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    label: 'Remember me',
    hint: '(15 days)',
    size: 'lg',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Remember me',
    hint: '(15 days)',
    disabled: true,
  },
};

export const DisabledChecked: Story = {
  args: {
    label: 'Remember me',
    hint: '(15 days)',
    defaultChecked: true,
    disabled: true,
  },
};
