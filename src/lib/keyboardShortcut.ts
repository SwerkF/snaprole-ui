/**
 * Declarative keyboard shortcut (matches `KeyboardEvent` from a `keydown` listener).
 */
export interface KeyboardShortcut {
  /** `KeyboardEvent.key` (e.g. `"/"`, `"k"`, `"Escape"`). */
  key: string;
  /**
   * If true, requires ⌘ on macOS or Ctrl on Windows/Linux (palette-style shortcuts).
   * When set, use this instead of separate `metaKey` / `ctrlKey` for cross-OS “⌘K” hints.
   */
  mod?: boolean;
  metaKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
}

export function matchesKeyboardShortcut(
  event: KeyboardEvent,
  shortcut: KeyboardShortcut
): boolean {
  const wantKey = shortcut.key;
  const keyOk =
    event.key === wantKey ||
    (wantKey.length === 1 &&
      event.key.length === 1 &&
      event.key.toLowerCase() === wantKey.toLowerCase());
  if (!keyOk) return false;

  if (shortcut.mod) {
    if (!(event.metaKey || event.ctrlKey)) return false;
  } else {
    if (shortcut.metaKey === true && !event.metaKey) return false;
    if (shortcut.metaKey === false && event.metaKey) return false;
    if (shortcut.ctrlKey === true && !event.ctrlKey) return false;
    if (shortcut.ctrlKey === false && event.ctrlKey) return false;
  }

  if (shortcut.shiftKey === true && !event.shiftKey) return false;
  if (shortcut.shiftKey === false && event.shiftKey) return false;
  if (shortcut.altKey === true && !event.altKey) return false;
  if (shortcut.altKey === false && event.altKey) return false;

  if (
    !shortcut.mod &&
    shortcut.metaKey !== true &&
    shortcut.ctrlKey !== true &&
    shortcut.altKey !== true
  ) {
    if (event.metaKey || event.ctrlKey || event.altKey) return false;
  }

  return true;
}

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable="true"]';

/**
 * Returns true if `document.activeElement` sits inside a text-editable control
 * (`input`, `textarea`, `select`, or `contenteditable`), excluding anything inside
 * `exceptRoot` (e.g. your own field that should receive the shortcut while focused).
 */
export function isFocusInOtherEditableField(exceptRoot: Element | null): boolean {
  const active = document.activeElement;
  if (!active || !(active instanceof Element)) return false;

  if (
    exceptRoot &&
    (active === exceptRoot || exceptRoot.contains(active))
  ) {
    return false;
  }

  const host = active.closest(EDITABLE_SELECTOR);
  return host != null;
}
