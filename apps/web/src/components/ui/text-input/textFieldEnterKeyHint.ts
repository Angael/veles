const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

function isTypingTarget(element: Element) {
  if (element instanceof HTMLSelectElement) return !element.disabled;
  if (element instanceof HTMLTextAreaElement) return !element.disabled && !element.readOnly;
  return (
    element instanceof HTMLInputElement &&
    !NON_TEXT_INPUT_TYPES.has(element.type) &&
    !element.disabled &&
    !element.readOnly
  );
}

/**
 * Mirrors the Enter key Chrome on Android gives a plain text field: "next", which moves focus,
 * when another field of the same form follows, otherwise "go". A `type="search"` input gets a
 * search key instead, so fields that are search inputs only to hide the autofill bar set this on
 * focus to keep the keyboard they had as text inputs.
 */
export function textFieldEnterKeyHint(input: HTMLInputElement) {
  const fields = input.form
    ? [...input.form.elements]
    : [...input.ownerDocument.querySelectorAll('input, select, textarea')].filter(
        (field) => !('form' in field && field.form),
      );
  const hasNext = fields
    .slice(fields.indexOf(input) + 1)
    .some(
      (field) =>
        isTypingTarget(field) &&
        field instanceof HTMLElement &&
        field.tabIndex >= 0 &&
        field.getClientRects().length > 0,
    );
  return hasNext ? 'next' : 'go';
}
