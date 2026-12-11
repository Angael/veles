import { Card } from '@/components/ui/card/Card';
import { Toggle } from '@/components/ui/toggle/Toggle';
import { useShowExtraNutrients } from '@/lib/extraNutrientsVisibility';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useUpdateNutritionSettingsMutation } from './account.query';
import css from './AccountPage.module.css';

/** Lets users who only care about kcal and macros hide saturated fat, salt, and fiber. */
export function NutritionSettingsCard() {
  const { t } = useI18n();
  const showExtraNutrients = useShowExtraNutrients();
  const updateMutation = useUpdateNutritionSettingsMutation();
  // Shows the new state at once; the route context catches up after the refetch.
  const checked = updateMutation.isPending ? updateMutation.variables : showExtraNutrients;

  return (
    <Card aria-labelledby='nutrition-settings-heading' as='section' data-appear='1'>
      <header className={css.sectionHeader}>
        <div>
          <h2 id='nutrition-settings-heading'>{t({ en: 'Nutrition', pl: 'Odżywianie' })}</h2>
          <p>
            {t({
              en: 'Choose what the food diary shows beside kcal and macros.',
              pl: 'Wybierz, co dziennik jedzenia pokazuje obok kcal i makroskładników.',
            })}
          </p>
        </div>
      </header>
      <label className={css.sharingSetting}>
        <span>
          <strong>
            {t({
              en: 'Show saturated fat, salt, and fiber',
              pl: 'Pokazuj tłuszcze nasycone, sól i błonnik',
            })}
          </strong>
          <small>
            {t({
              en: 'Hiding them keeps saved values and goals.',
              pl: 'Ukrycie zachowuje zapisane wartości i cele.',
            })}
          </small>
        </span>
        <Toggle
          checked={checked}
          disabled={updateMutation.isPending}
          onCheckedChange={(enabled) => updateMutation.mutate(enabled)}
        />
      </label>
    </Card>
  );
}
