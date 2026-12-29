import DownloadIcon from 'lucide-react-native/icons/download';
import EllipsisVerticalIcon from 'lucide-react-native/icons/ellipsis-vertical';
import LockIcon from 'lucide-react-native/icons/lock';
import UploadIcon from 'lucide-react-native/icons/upload';
import { useState } from 'react';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Menu, type MenuItem } from '../ui/Menu';
import { lockDiary } from './lockDiary';

export function LockButton() {
  return (
    <Btn
      icon={LockIcon}
      label={t({ en: 'Lock diary', pl: 'Zablokuj dziennik' })}
      onPress={lockDiary}
      variant='outline'
    />
  );
}

type BackupButtonProps = {
  busy: boolean;
  isEmpty: boolean;
  onExport: () => void;
  onImport: () => void;
};

export function BackupButton({ busy, isEmpty, onExport, onImport }: BackupButtonProps) {
  const [open, setOpen] = useState(false);
  const label = t({ en: 'Backup', pl: 'Kopia zapasowa' });

  const items: MenuItem[] = [
    {
      description: t({
        en: 'Adds the entries that are not here yet',
        pl: 'Dodaje wpisy, których tu jeszcze nie ma',
      }),
      icon: UploadIcon,
      label: t({ en: 'Import from a file', pl: 'Importuj z pliku' }),
      onPress: onImport,
    },
  ];
  if (!isEmpty) {
    items.unshift({
      description: t({
        en: 'The file is not encrypted: anyone who opens it can read your entries',
        pl: 'Plik nie jest zaszyfrowany: każdy, kto go otworzy, przeczyta wpisy',
      }),
      icon: DownloadIcon,
      label: t({ en: 'Export to a file', pl: 'Eksportuj do pliku' }),
      onPress: onExport,
    });
  }

  return (
    <>
      <Btn
        icon={EllipsisVerticalIcon}
        label={label}
        loading={busy}
        onPress={() => setOpen(true)}
        variant='outline'
      />
      <Menu items={items} onClose={() => setOpen(false)} open={open} title={label} />
    </>
  );
}
