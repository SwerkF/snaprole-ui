import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SelectInput } from './SelectInput';

const BriefcaseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
  </svg>
);

const GlobeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const roleOptions = [
  { value: 'actor', label: 'Actor' },
  { value: 'director', label: 'Director' },
  { value: 'producer', label: 'Producer' },
  { value: 'cinematographer', label: 'Cinematographer' },
  { value: 'screenwriter', label: 'Screenwriter' },
];

const countryOptions = [
  { value: 'fr', label: 'France' },
  { value: 'us', label: 'United States' },
  { value: 'uk', label: 'United Kingdom' },
  { value: 'de', label: 'Germany' },
  { value: 'es', label: 'Spain' },
];

const meta: Meta<typeof SelectInput> = {
  title: 'Components/SelectInput',
  component: SelectInput,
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
type Story = StoryObj<typeof SelectInput>;

export const Default: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Select a role',
  },
};

export const WithLeftElement: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Select a role',
    leftElement: <BriefcaseIcon />,
  },
};

export const WithValue: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    defaultValue: 'director',
    leftElement: <BriefcaseIcon />,
  },
};

export const Country: Story = {
  args: {
    label: 'Country',
    options: countryOptions,
    placeholder: 'Select a country',
    leftElement: <GlobeIcon />,
  },
};

export const WithError: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Select a role',
    leftElement: <BriefcaseIcon />,
    error: 'Please select a role to continue.',
  },
};

export const Small: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Select a role',
    size: 'sm',
    leftElement: <BriefcaseIcon />,
  },
};

export const Large: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Select a role',
    size: 'lg',
    leftElement: <BriefcaseIcon />,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Select a role',
    leftElement: <BriefcaseIcon />,
    disabled: true,
  },
};
