import { getFoodBarcode } from '@/lib/foodBarcode';
import BarcodeIcon from 'lucide-react-native/icons/barcode';
import { useState } from 'react';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Field } from '../ui/Field';
import { TextField } from '../ui/TextField';
import { BarcodeSheet } from './BarcodeSheet';

/** What the server accepts. */
export const BARCODE_PATTERN = /^\d{6,14}$/;

export function isBarcodeValid(barcode: string) {
  return barcode === '' || BARCODE_PATTERN.test(barcode);
}

type BarcodeFieldProps = {
  label: string;
  onChange: (barcode: string) => void;
  /** The barcode is complete: typed to the end or scanned. */
  onDone?: (barcode: string) => void;
  value: string;
};

export function BarcodeField({ label, onChange, onDone, value }: BarcodeFieldProps) {
  const [scanning, setScanning] = useState(false);

  function finish(text: string) {
    // The long line printed under some barcodes, `(01)…(17)…`, also has a date and a batch.
    const barcode = getFoodBarcode(text) ?? text.trim();
    if (barcode !== value) onChange(barcode);
    if (BARCODE_PATTERN.test(barcode)) onDone?.(barcode);
  }

  return (
    <Field
      error={
        isBarcodeValid(value.trim())
          ? undefined
          : t({ en: '6 to 14 digits', pl: 'Od 6 do 14 cyfr' })
      }
      label={label}
    >
      <TextField
        accessibilityLabel={label}
        keyboardType='numeric'
        onBlur={() => finish(value)}
        onChangeText={onChange}
        style={{ paddingRight: 5 }}
        trailing={
          <Btn
            icon={BarcodeIcon}
            label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
            onPress={() => setScanning(true)}
            size='sm'
            variant='ghost'
          />
        }
        value={value}
      />
      <BarcodeSheet onClose={() => setScanning(false)} onScan={finish} open={scanning} />
    </Field>
  );
}
