import { useEffect, useRef, type RefObject } from 'react';
import {
  isFocusInOtherEditableField,
  matchesKeyboardShortcut,
  type KeyboardShortcut,
} from './keyboardShortcut';

export type { KeyboardShortcut } from './keyboardShortcut';

export interface UseKeyboardShortcutOptions {
  /** Default: true */
  enabled?: boolean;
  /**
   * When the focused element is this node (or inside it), the shortcut is not invoked
   * (e.g. avoid stealing `/` while the user types in that same input).
   */
  ignoreWhenFocusWithin?: RefObject<Element | null>;
  /**
   * When true (default), does not fire while focus is in another text field
   * (`input`, `textarea`, `select`, `contenteditable`).
   */
  skipIfFocusInOtherEditable?: boolean;
  /** Default: false */
  preventDefault?: boolean;
  /** Default: `window` */
  eventTarget?: Window | Document | HTMLElement;
  /** Default: false */
  capture?: boolean;
}

/**
 * Registers a global `keydown` listener when `shortcut` and `enabled` are set.
 * Uses refs internally so `callback` identity does not re-bind the listener every render.
 */
export function useKeyboardShortcut(
  shortcut: KeyboardShortcut | null | undefined,
  callback: (event: KeyboardEvent) => void,
  options?: UseKeyboardShortcutOptions
): void {
  const {
    enabled = true,
    ignoreWhenFocusWithin,
    skipIfFocusInOtherEditable = true,
    preventDefault = false,
    eventTarget,
    capture = false,
  } = options ?? {};

  const shortcutRef = useRef(shortcut);
  shortcutRef.current = shortcut;

  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  const ignoreRef = useRef(ignoreWhenFocusWithin);
  ignoreRef.current = ignoreWhenFocusWithin;

  const active = Boolean(shortcut) && enabled;

  useEffect(() => {
    if (!active) return;

    const target = eventTarget ?? window;

    const onKeyDown = (event: KeyboardEvent) => {
      const spec = shortcutRef.current;
      if (!spec) return;

      if (event.repeat) return;
      if (!matchesKeyboardShortcut(event, spec)) return;

      const scope = ignoreRef.current?.current ?? null;
      if (scope) {
        const activeEl = document.activeElement;
        if (
          activeEl &&
          (activeEl === scope || scope.contains(activeEl))
        ) {
          return;
        }
      }

      if (
        skipIfFocusInOtherEditable &&
        isFocusInOtherEditableField(scope)
      ) {
        return;
      }

      if (preventDefault) event.preventDefault();
      callbackRef.current(event);
    };

    target.addEventListener('keydown', onKeyDown, capture);
    return () => target.removeEventListener('keydown', onKeyDown, capture);
  }, [
    active,
    capture,
    eventTarget,
    preventDefault,
    skipIfFocusInOtherEditable,
  ]);
}
