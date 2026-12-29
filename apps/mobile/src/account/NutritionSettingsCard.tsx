import { useSetShowExtraNutrientsMutation, useShowExtraNutrients } from '../api/user.query';
import { t } from '../i18n';
import { Card } from '../ui/Card';
import { SettingRow } from './SettingRow';

/** Lets users who only care about kcal and macros hide salt, saturated fat, and fiber. */
export function NutritionSettingsCard() {
  const showExtras = useShowExtraNutrients();
  const setShowExtras = useSetShowExtraNutrientsMutation();

  return (
    <Card title={t({ en: 'Nutrition', pl: 'Odżywianie' })}>
      <SettingRow
        description={t({
          en: 'Hiding them keeps saved values and goals.',
          pl: 'Ukrycie zachowuje zapisane wartości i cele.',
        })}
        label={t({
          en: 'Show salt, saturated fat, and fiber',
          pl: 'Pokazuj sól, tłuszcze nasycone i błonnik',
        })}
        onChange={(enabled) => setShowExtras.mutate(enabled)}
        value={showExtras}
      />
    </Card>
  );
}
