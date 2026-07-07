import { useMemo } from 'react';
import type { InlineAutocompleteProps } from './inlineAutocomplete';
import {
  getCompletionSuffix,
  hasInlineAutocompleteConfig,
  resolveInlineSuggestion,
  shouldAcceptInlineCompletion,
} from './inlineAutocomplete';

export function useInlineAutocomplete(
  value: string,
  options: InlineAutocompleteProps,
  enabled: boolean
) {
  const active = enabled && hasInlineAutocompleteConfig(options);

  const fullSuggestion = useMemo(
    () => (active ? resolveInlineSuggestion(value, options) : null),
    [
      active,
      value,
      options.autocompleteSuggestion,
      options.autocompleteSuggestions,
      options.getAutocompleteSuggestion,
    ]
  );

  const suffix = useMemo(
    () => (active ? getCompletionSuffix(value, fullSuggestion) : ''),
    [active, value, fullSuggestion]
  );

  const tryAcceptCompletion = (
    event: React.KeyboardEvent<HTMLInputElement>,
    applyValue: (completed: string) => void
  ): boolean => {
    if (!active || !fullSuggestion || !suffix) return false;
    if (!shouldAcceptInlineCompletion(event, suffix)) return false;

    event.preventDefault();
    applyValue(fullSuggestion);
    options.onAutocompleteComplete?.(fullSuggestion);
    return true;
  };

  return {
    active,
    fullSuggestion,
    suffix,
    tryAcceptCompletion,
  };
}
