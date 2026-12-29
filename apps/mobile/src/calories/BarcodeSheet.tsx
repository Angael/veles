import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { Sheet } from '../ui/Sheet';
import { BarcodeCamera } from './BarcodeCamera';

type BarcodeSheetProps = {
  onClose: () => void;
  onScan: (barcode: string) => void;
  open: boolean;
};

/** Reads one barcode into a form. */
export function BarcodeSheet({ onClose, onScan, open }: BarcodeSheetProps) {
  return (
    <Sheet
      onClose={onClose}
      open={open}
      title={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
    >
      <View style={styles.camera}>
        <BarcodeCamera
          covered={!open}
          onScan={(barcode) => {
            onClose();
            onScan(barcode);
          }}
          paused={!open}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ camera: { height: 340 } });
