/** Props shared by text fields that support inline ghost completion (Tab / →). */
export interface InlineAutocompleteProps {
  /** Static strings; first prefix match wins. */
  autocompleteSuggestions?: string[];
  /** Custom resolver; return the full string to complete to, or null. */
  getAutocompleteSuggestion?: (value: string) => string | null | undefined;
  /** Parent-controlled full suggestion (e.g. from an API). */
  autocompleteSuggestion?: string | null;
  /** Fired when the user accepts the ghost suffix (Tab or → at end of field). */
  onAutocompleteComplete?: (value: string) => void;
}

export function findPrefixSuggestion(query: string, suggestions: string[]): string | null {
  if (!query) return null;
  const lower = query.toLowerCase();
  const match = suggestions.find(
    (s) => s.toLowerCase().startsWith(lower) && s.length > query.length
  );
  return match ?? null;
}

export function isValidInlineCompletion(value: string, full: string): boolean {
  return (
    full.length > value.length &&
    full.toLowerCase().startsWith(value.toLowerCase())
  );
}

export function resolveInlineSuggestion(
  value: string,
  options: InlineAutocompleteProps
): string | null {
  const { autocompleteSuggestion, getAutocompleteSuggestion, autocompleteSuggestions } =
    options;

  if (autocompleteSuggestion != null && autocompleteSuggestion !== '') {
    return isValidInlineCompletion(value, autocompleteSuggestion)
      ? autocompleteSuggestion
      : null;
  }

  if (getAutocompleteSuggestion) {
    const resolved = getAutocompleteSuggestion(value);
    if (resolved != null && resolved !== '' && isValidInlineCompletion(value, resolved)) {
      return resolved;
    }
    return null;
  }

  if (autocompleteSuggestions?.length) {
    return findPrefixSuggestion(value, autocompleteSuggestions);
  }

  return null;
}

export function getCompletionSuffix(value: string, full: string | null): string {
  if (!full || !isValidInlineCompletion(value, full)) return '';
  return full.slice(value.length);
}

export function isCaretAtEnd(input: HTMLInputElement): boolean {
  const { selectionStart, selectionEnd, value } = input;
  if (selectionStart == null || selectionEnd == null) return true;
  return selectionStart === selectionEnd && selectionEnd === value.length;
}

export function shouldAcceptInlineCompletion(
  event: React.KeyboardEvent<HTMLInputElement>,
  suffix: string
): boolean {
  if (!suffix) return false;
  if (event.key === 'Tab') return true;
  if (event.key === 'ArrowRight' && isCaretAtEnd(event.currentTarget)) return true;
  return false;
}

export function hasInlineAutocompleteConfig(
  options: InlineAutocompleteProps
): boolean {
  return (
    (options.autocompleteSuggestions?.length ?? 0) > 0 ||
    options.getAutocompleteSuggestion != null ||
    (options.autocompleteSuggestion != null && options.autocompleteSuggestion !== '')
  );
}
