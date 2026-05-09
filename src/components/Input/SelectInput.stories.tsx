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

/**
 * Loads options via `apiRequest` (same pattern as `Button`’s `url`).
 * Uses JSONPlaceholder `/users` (returns ~10 users; **does not honor offset/limit**, pagination is a no-op).
 * Requires network + CORS. Debounced `q` is sent but ignored.
 */
export const RemoteOptions: Story = {
  render: () => {
    const [value, setValue] = useState<string>('');
    return (
      <div className="flex flex-col gap-3">
        <SelectInput
          label="User"
          options={[]}
          optionsUrl="https://jsonplaceholder.typicode.com/users"
          optionsRequestOptions={{ method: 'GET' }}
          searchParam="q"
          searchDebounceMs={400}
          placeholder="Open the list, shimmer while loading"
          listHeading="Users"
          leftElement={<BriefcaseIcon />}
          value={value}
          onChange={setValue}
        />
        <p className="text-xs text-gray-500">Selected value: {value || ' '}</p>
      </div>
    );
  },
};

/**
 * Long static list, open the menu and scroll inside the panel (no API).
 */
export const ManyStaticOptions: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <div className="flex flex-col gap-3">
        <SelectInput
          label="Pick one"
          options={manyStaticOptions}
          placeholder="Type to filter…"
          listHeading="80 local items"
          leftElement={<BriefcaseIcon />}
          value={value}
          onChange={setValue}
        />
        <p className="text-xs text-gray-500">Selected: {value || ' '}</p>
      </div>
    );
  },
};

/**
 * Paginated remote options, JSONPlaceholder supports `_start` + `_limit` on `/posts`.
 * Open the menu, scroll to the bottom; more rows load until ~100 posts are exhausted.
 * Requires network + CORS from Storybook.
 */
export const RemotePaginatedPosts: Story = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <div className="flex flex-col gap-3">
        <SelectInput
          label="Post"
          options={[]}
          optionsUrl="https://jsonplaceholder.typicode.com/posts"
          optionsRequestOptions={{ method: 'GET' }}
          searchParam="q"
          searchDebounceMs={400}
          optionsPageSize={8}
          offsetParam="_start"
          limitParam="_limit"
          placeholder="Open list → scroll down for next pages"
          listHeading="Posts (paginated)"
          leftElement={<BriefcaseIcon />}
          value={value}
          onChange={setValue}
        />
        <p className="text-xs text-gray-500 max-w-[420px] leading-relaxed">
          Uses default parsing (<code className="text-[11px]">id</code> +{' '}
          <code className="text-[11px]">title</code>). Extra query params such as{' '}
          <code className="text-[11px]">q</code> are ignored by this API.
        </p>
        <p className="text-xs text-gray-500">Selected post id: {value || ' '}</p>
      </div>
    );
  },
};
