import type { CalorieLog } from '@/pages/calories/calories.api';
import { MAX_FOOD_LOG_MULTIPLIER, productCountText } from '@/pages/calories/calorieHelpers';
import ScalingIcon from 'lucide-react-native/icons/scaling';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { NumberField } from '../ui/NumberField';
import { Sheet } from '../ui/Sheet';
import { Txt } from '../ui/Txt';
import { useMultiplyLogsMutation } from './foodLogs.query';

/** ×½ is for a full portion that was logged but only half of it eaten. */
const presets = [
  { factor: 0.5, label: '×½' },
  { factor: 2, label: '×2' },
  { factor: 3, label: '×3' },
];

type MultiplySheetProps = {
  logs: CalorieLog[];
  onClose: () => void;
  onDone: () => void;
  open: boolean;
};

/** Changes the eaten amount of the products, e.g. ×2 for a second portion. */
export function MultiplySheet({ logs, onClose, onDone, open }: MultiplySheetProps) {
  const products = t(productCountText(logs.length));
  return (
    <Sheet
      onClose={onClose}
      open={open}
      title={t({ en: `Multiply ${products}`, pl: `Pomnóż ${products}` })}
    >
      <MultiplyForm logs={logs} onDone={onDone} />
    </Sheet>
  );
}

function MultiplyForm({ logs, onDone }: Pick<MultiplySheetProps, 'logs' | 'onDone'>) {
  const [factor, setFactor] = useState<number | null>(2);
  const mutation = useMultiplyLogsMutation();
  const valid = factor !== null && factor > 0;
  const kcal = logs.reduce((sum, log) => sum + log.kcal, 0);

  function save() {
    if (!valid || mutation.isPending) return;
    mutation.mutate({ factor, ids: logs.map((log) => log.id) }, { onSuccess: onDone });
  }

  return (
    <>
      <Txt size={14} tone='muted'>
        {t({
          en: 'Grams, kcal, and macros of each product are multiplied.',
          pl: 'Gramy, kcal i makroskładniki każdego produktu zostaną pomnożone.',
        })}
      </Txt>
      <View style={styles.row}>
        {presets.map((preset) => (
          <Btn
            key={preset.factor}
            onPress={() => setFactor(preset.factor)}
            style={styles.preset}
            variant={factor === preset.factor ? 'main' : 'outline'}
          >
            {preset.label}
          </Btn>
        ))}
        <View style={styles.input}>
          <NumberField
            digits={2}
            label={t({ en: 'Multiply by', pl: 'Pomnóż przez' })}
            max={MAX_FOOD_LOG_MULTIPLIER}
            onChange={setFactor}
            onSubmit={save}
            steppers={false}
            value={factor}
          />
        </View>
      </View>
      <Txt style={styles.preview} tone='muted'>
        {`${formatWhole(kcal)} kcal → `}
        <Txt tone='strong' weight='600'>{`${valid ? formatWhole(kcal * factor) : '–'} kcal`}</Txt>
      </Txt>
      <Btn
        disabled={!valid}
        icon={ScalingIcon}
        loading={mutation.isPending}
        onPress={save}
        size='lg'
      >
        {t({ en: 'Multiply', pl: 'Pomnóż' })}
      </Btn>
    </>
  );
}

const styles = StyleSheet.create({
  input: { flex: 1.2 },
  preset: { flex: 1, minHeight: 48, paddingHorizontal: 4 },
  preview: { fontVariant: ['tabular-nums'], textAlign: 'center' },
  row: { flexDirection: 'row', gap: space.xs },
});
