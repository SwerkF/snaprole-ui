import React, { useState } from 'react';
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

/** Local-only long list for exercising dropdown scrolling (no network). */
const manyStaticOptions = Array.from({ length: 80 }, (_, i) => ({
  value: `item-${i + 1}`,
  label: `Option ${i + 1}, scroll the panel`,
}));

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
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
  },
};

export const WithLeftElement: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    leftElement: <BriefcaseIcon />,
  },
};

export const WithValue: Story = {
  render: () => {
    const [value, setValue] = useState('director');
    return (
      <SelectInput
        label="Role"
        options={roleOptions}
        value={value}
        onChange={setValue}
        leftElement={<BriefcaseIcon />}
      />
    );
  },
};

export const Country: Story = {
  args: {
    label: 'Country',
    options: countryOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a country',
    leftElement: <GlobeIcon />,
  },
};

export const WithError: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    leftElement: <BriefcaseIcon />,
    error: 'Please select a role to continue.',
  },
};

export const Small: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    size: 'sm',
    leftElement: <BriefcaseIcon />,
  },
};

export const Large: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    size: 'lg',
    leftElement: <BriefcaseIcon />,
  },
};

export const Disabled: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    leftElement: <BriefcaseIcon />,
    disabled: true,
  },
};

export const WithShortcutHint: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    shortcutHint: '/',
    shortcutFocus: { key: '/' },
    leftElement: <BriefcaseIcon />,
  },
};

export const ShortcutWithoutChevron: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    shortcutHint: '⌘K',
    showChevron: false,
    shortcutFocus: { key: 'k', mod: true },
    leftElement: <BriefcaseIcon />,
  },
};

/** Parent owns filtering/fetching; pass updated `options` from `onChange`. */
export const RemoteSearch: Story = {
  render: () => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [results, setResults] = useState(roleOptions);

    const handleChange = (next: string) => {
      setQuery(next);
      setIsLoading(true);
      window.setTimeout(() => {
        const q = next.trim().toLowerCase();
        setResults(
          q
            ? roleOptions.filter((o) => o.label.toLowerCase().includes(q))
            : roleOptions
        );
        setIsLoading(false);
      }, 400);
    };

    return (
      <SelectInput
        label="Role"
        options={results}
        filterOptions={false}
        isLoading={isLoading}
        onChange={handleChange}
        searchDebounceMs={300}
        placeholder="Search roles…"
        listHeading="Results"
        leftElement={<BriefcaseIcon />}
      />
    );
  },
};

export const StaticListNoFilter: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    filterOptions: false,
    placeholder: 'Pick from the full list',
    listHeading: 'All roles',
    leftElement: <BriefcaseIcon />,
  },
};

export const WithSearchDebounce: Story = {
  render: () => {
    const [value, setValue] = useState('director');
    return (
      <SelectInput
        label="Role"
        options={roleOptions}
        value={value}
        onChange={setValue}
        filterOptions={true}
        leftElement={<BriefcaseIcon />}
        searchDebounceMs={1000}
        placeholder="Type to filter…"
        listHeading="Select a role"
      />
    );
  },
};

export const hasMoreOptions: Story = {
  args: {
    label: 'Role',
    options: roleOptions,
    placeholder: 'Type to filter…',
    listHeading: 'Select a role',
    leftElement: <BriefcaseIcon />,
    isLoadingMore: true,
  },
};