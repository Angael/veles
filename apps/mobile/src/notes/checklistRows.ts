export const MAX_ITEM_LENGTH = 240;

export type ChecklistRow = { checked: boolean; id: string; name: string };

/** Rows are one line, the same as on the server. */
export function toItemName(text: string) {
  return text.replaceAll(/\s*[\r\n]+\s*/g, ' ').trim();
}

/** The rows of a pasted or converted text, one for each line that is not empty. */
export function toItemNames(text: string) {
  return text
    .split(/[\r\n]+/)
    .map((line) => line.trim().slice(0, MAX_ITEM_LENGTH))
    .filter(Boolean);
}
