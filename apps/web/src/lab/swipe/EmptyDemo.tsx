import { Btn } from '@/components/ui/btn/Btn';
import { useI18n } from '@/lib/i18n/I18nProvider';
import css from './Swipe.module.css';

export function EmptyDemo({ onRestore }: { onRestore: () => void }) {
  const { t } = useI18n();

  return (
    <div className={css.empty}>
      <p>{t({ en: 'Everything is deleted.', pl: 'Wszystko usunięte.' })}</p>
      <Btn onClick={onRestore} size='sm' variant='outlineMain'>
        {t({ en: 'Bring it all back', pl: 'Przywróć wszystko' })}
      </Btn>
    </div>
  );
}
