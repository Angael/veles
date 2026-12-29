import { t } from '../i18n';
import { confirm } from '../ui/confirm';

export const untitledEntry = () => t({ en: 'Untitled entry', pl: 'Wpis bez tytułu' });

export function confirmDelete(title: string) {
  const name = title.trim() || untitledEntry();
  return confirm({
    action: t({ en: 'Delete', pl: 'Usuń' }),
    message: t({ en: 'This cannot be undone.', pl: 'Tego nie można cofnąć.' }),
    title: t({ en: `Delete “${name}”?`, pl: `Usunąć „${name}”?` }),
  });
}
