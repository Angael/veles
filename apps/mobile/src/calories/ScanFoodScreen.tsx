import { useBarcodeLookup } from '@/components/ui/barcode-scanner/useBarcodeLookup';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Screen } from '../ui/Screen';
import { TextField } from '../ui/TextField';
import { useToday } from '../useToday';
import { openAddFood, useAddFoodState } from './addFood';
import { ScreenBarcodeCamera } from './BarcodeCamera';
import { useLookupBarcodeMutation } from './foods.query';
import { LookupNotice } from './LookupNotice';

/** Finds a product by its barcode and opens "Add food" for it. */
export function ScanFoodScreen({ route }: ScreenProps<'ScanFood'>) {
  const today = useToday();
  const date = route.params?.date ?? today;
  const insets = useSafeAreaInsets();
  const [typed, setTyped] = useState('');
  const isAdding = useAddFoodState() !== null;
  const { mutateAsync } = useLookupBarcodeMutation();
  const { dismiss, lookup, lookupBarcode } = useBarcodeLookup(async (barcode) => {
    const result = await mutateAsync(barcode);
    if (result.status !== 'found') return false;
    // Over the scanner: saving goes to the diary, closing the sheet scans the next product.
    openAddFood(result.food, date);
    return true;
  });

  return (
    <Screen scroll={false} title={t({ en: 'Scan barcode', pl: 'Zeskanuj kod kreskowy' })}>
      <KeyboardAvoidingView behavior='padding' style={styles.fill}>
        <View style={[styles.content, { paddingBottom: insets.bottom + space.sm }]}>
          <ScreenBarcodeCamera
            covered={isAdding}
            notice={
              <LookupNotice
                lookup={lookup}
                onAdd={(barcode) => nav.replace('CreateFood', { barcode, date, log: true })}
                onDismiss={dismiss}
                onRetry={(barcode) => void lookupBarcode(barcode)}
              />
            }
            onScan={(barcode) => void lookupBarcode(barcode)}
            paused={isAdding || lookup.status !== 'idle'}
          />
          <View style={styles.manual}>
            <TextField
              accessibilityLabel={t({
                en: 'Enter barcode manually',
                pl: 'Wpisz kod kreskowy ręcznie',
              })}
              keyboardType='numeric'
              onChangeText={setTyped}
              onSubmitEditing={() => void lookupBarcode(typed)}
              placeholder={t({ en: 'Or type the barcode', pl: 'Lub wpisz kod kreskowy' })}
              returnKeyType='search'
              style={styles.fill}
              value={typed}
            />
            <Btn
              disabled={!typed.trim()}
              onPress={() => void lookupBarcode(typed)}
              size='lg'
              variant='outline'
            >
              {t({ en: 'Look up', pl: 'Szukaj' })}
            </Btn>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, gap: space.sm, paddingHorizontal: space.sm },
  fill: { flex: 1 },
  manual: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
});
