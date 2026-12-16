import { FileTextIcon, ListChecksIcon, UsersIcon } from 'lucide-react';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { NoteSummary, NoteListItem } from './notes.api';

function snippet(text: string, query: string) {
  const index = text.toLowerCase().indexOf(query);
  if (!query || index < 0) return text;
  const start = Math.max(0, index - 24);
  return (
    <>
      {start > 0 ? '…' : ''}
      {text.slice(start, index)}
      <mark>{text.slice(index, index + query.length)}</mark>
      {text.slice(index + query.length)}
    </>
  );
}

export function NotePreview({
  note,
  query,
}: {
  note: NoteSummary & { rows: NoteListItem[] };
  query: string;
}) {
  const { t } = useI18n();
  const rows = note.type === 'shopping_list' ? note.rows : undefined;
  const match = query ? rows?.find((row) => row.name.toLowerCase().includes(query)) : undefined;
  const left = rows?.filter((row) => !row.checked) ?? [];
  let preview = snippet(note.content, query);
  if (rows && !rows.length) preview = t({ en: 'No items yet.', pl: 'Brak pozycji.' });
  if (rows?.length)
    preview = left.map((row) => row.name).join(' · ') || t({ en: 'All done', pl: 'Gotowe' });
  if (match)
    preview = (
      <>
        {match.checked ? '✓ ' : ''}
        {snippet(match.name, query)}
      </>
    );
  return (
    <>
      <strong>
        {rows ? <ListChecksIcon /> : <FileTextIcon />}
        <span>{snippet(note.title, query)}</span>
        {(!note.isOwned || note.shared) && (
          <UsersIcon
            aria-label={!note.isOwned ? note.ownerName : t({ en: 'Shared', pl: 'Udostępniona' })}
          />
        )}
      </strong>
      <span>{preview}</span>
      {rows && rows.length > 0 && (
        <small>
          {rows.length - left.length} / {rows.length}
          <progress
            aria-label={t({ en: 'Completed', pl: 'Ukończone' })}
            max={rows.length}
            value={rows.length - left.length}
          />
        </small>
      )}
    </>
  );
}
