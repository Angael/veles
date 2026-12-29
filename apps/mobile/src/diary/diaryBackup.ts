import { t } from '../i18n';
import { byDate, type DiaryEntry } from './useDiaryEntries';

/** The same file as `apps/web/src/pages/diary/diaryBackup.ts`: readable JSON, not encrypted. */
const VERSION = 1;
const MAX_ENTRIES = 5000;
const MAX_TITLE_LENGTH = 160;
const MAX_TEXT_LENGTH = 16_000;

export type BackupEntry = {
  createdAt?: string;
  entryDate: string;
  markdown: string;
  title: string;
  updatedAt?: string;
};

/** Text of the export file, oldest entry first. */
export function createDiaryBackup(entries: readonly DiaryEntry[]) {
  const backup = {
    entries: entries
      .filter((entry) => !entry.unreadable)
      .toSorted((first, second) => byDate(second, first))
      .map((entry) => ({
        createdAt: new Date(entry.createdAt).toISOString(),
        entryDate: entry.entryDate,
        markdown: entry.markdown,
        title: entry.title,
        updatedAt: new Date(entry.updatedAt).toISOString(),
      })),
    version: VERSION,
  };
  return JSON.stringify(backup, null, 2);
}

function isDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(date.valueOf()) &&
    date.toISOString().startsWith(value)
  );
}

function parseEntry(value: unknown): BackupEntry | null {
  if (typeof value !== 'object' || value === null) return null;
  if (!('entryDate' in value && 'markdown' in value && 'title' in value)) return null;
  const { entryDate, markdown, title } = value;
  if (typeof entryDate !== 'string' || !isDate(entryDate)) return null;
  if (typeof markdown !== 'string' || markdown.length > MAX_TEXT_LENGTH) return null;
  if (typeof title !== 'string' || title.length > MAX_TITLE_LENGTH) return null;
  return {
    createdAt: 'createdAt' in value ? readTime(value.createdAt) : undefined,
    entryDate,
    markdown,
    title,
    updatedAt: 'updatedAt' in value ? readTime(value.updatedAt) : undefined,
  };
}

/** Full ISO time, or undefined: the server then uses the current time. */
function readTime(value: unknown) {
  if (typeof value !== 'string') return undefined;
  const time = new Date(value);
  return Number.isNaN(time.valueOf()) ? undefined : time.toISOString();
}

function readEntries(value: unknown): unknown[] | null {
  if (typeof value !== 'object' || value === null) return null;
  if (!('version' in value && value.version === VERSION)) return null;
  if (!('entries' in value && Array.isArray(value.entries))) return null;
  return value.entries.length <= MAX_ENTRIES ? value.entries : null;
}

/** Reads an export file; the error messages are for the user. */
export function parseDiaryBackup(json: string): BackupEntry[] {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error(
      t({ en: 'The file is not valid JSON.', pl: 'Plik nie zawiera poprawnego JSON.' }),
    );
  }

  const found = readEntries(value);
  const entries = found?.map(parseEntry).filter((entry) => entry !== null);
  if (!found || !entries || entries.length !== found.length) {
    throw new Error(
      t({
        en: 'The file is not a Veles diary export.',
        pl: 'Plik nie jest eksportem dziennika Veles.',
      }),
    );
  }
  return entries;
}

type Content = Pick<BackupEntry, 'entryDate' | 'markdown' | 'title'>;
const keyOf = ({ entryDate, markdown, title }: Content) =>
  JSON.stringify([entryDate, title, markdown]);

/** Drops entries that already exist or repeat in the file, so importing twice changes nothing. */
export function selectNewEntries(existing: readonly DiaryEntry[], backup: readonly BackupEntry[]) {
  const seen = new Set(existing.map(keyOf));
  return backup.filter((entry) => {
    const key = keyOf(entry);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
