import React from 'react';
import * as Radix from '@radix-ui/react-dropdown-menu';

export type UserMenuSize = 'sm' | 'md' | 'lg';

export interface UserMenuItem {
  label: string;
  icon?: React.ReactElement;
  onClick?: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

export interface UserMenuGroup {
  label?: string;
  items: UserMenuItem[];
}

const sizeConfig: Record<UserMenuSize, {
  wrapper: string;
  avatar: string;
  avatarText: string;
  name: string;
  role: string;
  chevronSize: number;
  contentPadding: string;
  item: string;
  groupLabel: string;
  separatorMargin: string;
}> = {
  sm: {
    wrapper: 'px-3 py-3 gap-2.5',
    avatar: 'size-9',
    avatarText: 'text-[11px]',
    name: 'text-sm',
    role: 'text-xs',
    chevronSize: 14,
    contentPadding: 'p-1.5',
    item: 'px-3 py-2 text-sm gap-2 rounded-xl',
    groupLabel: 'text-[10px] px-3 py-1',
    separatorMargin: 'my-1 mx-2',
  },
  md: {
    wrapper: 'px-4 py-4 gap-3',
    avatar: 'size-12',
    avatarText: 'text-sm',
    name: 'text-lg',
    role: 'text-sm',
    chevronSize: 16,
    contentPadding: 'p-2',
    item: 'px-3 py-2.5 text-sm gap-2.5 rounded-xl',
    groupLabel: 'text-[10px] px-3 py-1.5',
    separatorMargin: 'my-1.5 mx-2',
  },
  lg: {
    wrapper: 'px-5 py-5 gap-4',
    avatar: 'size-14',
    avatarText: 'text-base',
    name: 'text-xl',
    role: 'text-base',
    chevronSize: 18,
    contentPadding: 'p-2.5',
    item: 'px-4 py-3 text-base gap-3 rounded-xl',
    groupLabel: 'text-xs px-4 py-2',
    separatorMargin: 'my-2 mx-3',
  },
};

const ChevronDownIcon = ({ size }: { size: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export interface UserMenuProps {
  name: string;
  role?: string;
  avatarSrc?: string;
  avatarAlt?: string;
  items?: UserMenuItem[];
  groups?: UserMenuGroup[];
  size?: UserMenuSize;
  className?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const UserMenu = ({
  name,
  role,
  avatarSrc,
  avatarAlt,
  items,
  groups,
  size = 'md',
  className = '',
  open,
  defaultOpen,
  onOpenChange,
}: UserMenuProps) => {
  const s = sizeConfig[size];

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  const resolvedGroups: UserMenuGroup[] =
    groups ?? (items ? [{ items }] : []);

  return (
    <Radix.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <Radix.Trigger asChild>
        <button
          className={`flex items-center w-full rounded-2xl border border-gray-200 bg-white ${s.wrapper} ${className}`}
          aria-label={`${name} menu`}
        >
          <span
            className={`shrink-0 ${s.avatar} rounded-full overflow-hidden bg-gray-100 flex items-center justify-center`}
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={avatarAlt ?? name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className={`text-gray-600 font-semibold ${s.avatarText}`}>
                {initials}
              </span>
            )}
          </span>

          <span className="flex-1 flex flex-col items-start min-w-0">
            <span
              className={`text-gray-900 font-bold ${s.name} leading-snug truncate w-full text-left`}
            >
              {name}
            </span>
            {role && (
              <span
                className={`text-gray-400 ${s.role} leading-snug truncate w-full text-left`}
              >
                {role}
              </span>
            )}
          </span>

          <span className="shrink-0 text-gray-500">
            <ChevronDownIcon size={s.chevronSize} />
          </span>
        </button>
      </Radix.Trigger>

      {resolvedGroups.length > 0 && (
        <Radix.Portal>
          <Radix.Content
            className={`z-50 w-(--radix-dropdown-menu-trigger-width) min-w-[180px] rounded-2xl border border-gray-200 bg-white shadow-sm ${s.contentPadding}`}
            sideOffset={8}
            align="start"
          >
            {resolvedGroups.map((group, gi) => (
              <React.Fragment key={gi}>
                {gi > 0 && (
                  <Radix.Separator
                    className={`h-px bg-gray-100 ${s.separatorMargin}`}
                  />
                )}
                {group.label && (
                  <Radix.Label
                    className={`text-gray-400 font-medium uppercase ${s.groupLabel}`}
                  >
                    {group.label}
                  </Radix.Label>
                )}
                {group.items.map((item, ii) => (
                  <Radix.Item
                    key={ii}
                    disabled={item.disabled}
                    onSelect={item.onClick}
                    className={`flex items-center cursor-pointer select-none outline-none ${s.item} ${
                      item.destructive
                        ? 'text-red-500 data-highlighted:bg-red-50'
                        : 'text-gray-900 data-highlighted:bg-gray-50'
                    } data-disabled:opacity-40 data-disabled:pointer-events-none`}
                  >
                    {item.icon && (
                      <span className="shrink-0 text-current">{item.icon}</span>
                    )}
                    <span className="font-medium flex-1">{item.label}</span>
                  </Radix.Item>
                ))}
              </React.Fragment>
            ))}
          </Radix.Content>
        </Radix.Portal>
      )}
    </Radix.Root>
  );
};
