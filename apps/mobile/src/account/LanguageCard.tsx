import { useState } from 'react';
import { chosenLocale, formatDate, formatNumber, type Locale, phoneLocale, t } from '../i18n';
import { Card } from '../ui/Card';
import { Segmented } from '../ui/Segmented';
import { showError } from '../ui/toast';
import { Txt } from '../ui/Txt';
import { changeLanguage } from './language';

type Choice = Locale | 'system';

const phoneLanguage =
  phoneLocale === 'pl' ? t({ en: 'Polish', pl: 'polski' }) : t({ en: 'English', pl: 'angielski' });

/** App language: the phone's own, or a fixed one. */
export function LanguageCard() {
  const [choice, setChoice] = useState<Choice>(chosenLocale ?? 'system');
  const sample = `${formatDate('2026-12-31', { day: '2-digit', month: '2-digit' })} · ${formatNumber(1234.5)}`;

  function change(next: Choice) {
    setChoice(next);
    changeLanguage(next === 'system' ? null : next).catch((error: unknown) =>
      showError(t({ en: 'Restart the app', pl: 'Uruchom aplikację ponownie' }), error),
    );
  }

  return (
    <Card title={t({ en: 'Language', pl: 'Język' })}>
      <Segmented
        label={t({ en: 'Language', pl: 'Język' })}
        onChange={change}
        options={[
          { label: t({ en: 'System', pl: 'Systemowy' }), value: 'system' },
          { label: 'Polski', value: 'pl' },
          { label: 'English', value: 'en' },
        ]}
        value={choice}
      />
      <Txt size={13} tone='muted'>
        {t({
          en: `Also sets date and number formats: ${sample}. Phone language: ${phoneLanguage}.`,
          pl: `Ustawia też format dat i liczb: ${sample}. Język telefonu: ${phoneLanguage}.`,
        })}
      </Txt>
    </Card>
  );
}
