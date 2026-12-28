import { getFoodBarcode } from '@/lib/foodBarcode';
import { useIsFocused } from '@react-navigation/native';
import { type BarcodeType, CameraView, useCameraPermissions } from 'expo-camera';
import CameraOffIcon from 'lucide-react-native/icons/camera-off';
import FlashlightIcon from 'lucide-react-native/icons/flashlight';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { longPressFeedback } from '../ui/haptics';
import { Txt } from '../ui/Txt';

const TYPES: BarcodeType[] = [
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'itf14',
  'code128',
  'datamatrix',
  'qr',
];
/** `getFoodBarcode` uses the browser's names. */
const browserFormats: Record<string, string> = { datamatrix: 'data_matrix', qr: 'qr_code' };
/** One wrong read must not open a wrong product. */
const READS_NEEDED = 2;

type BarcodeCameraProps = {
  /** Shown over the bottom of the picture. */
  notice?: ReactNode;
  onScan: (barcode: string) => void;
  paused?: boolean;
};

/** Camera picture that reads food barcodes; it stops after a read until `paused` changes. */
export function BarcodeCamera({ notice, onScan, paused = false }: BarcodeCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const reads = useRef({ barcode: '', count: 0 });

  useEffect(() => {
    if (permission?.canAskAgain && !permission.granted) void requestPermission();
  }, [permission, requestPermission]);
  useEffect(() => {
    if (!paused) reads.current = { barcode: '', count: 0 };
  }, [paused]);

  // Typed barcodes still work without the camera, so the notice shows in both cases.
  const bottomNotice = notice ? <View style={styles.notice}>{notice}</View> : null;
  if (permission && !permission.granted) {
    return (
      <View style={styles.root}>
        <NoPermission />
        {bottomNotice}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {permission ? (
        <CameraView
          barcodeScannerSettings={{ barcodeTypes: TYPES }}
          enableTorch={torch}
          facing='back'
          onBarcodeScanned={
            paused
              ? undefined
              : ({ data, type }) => {
                  const barcode = getFoodBarcode(data, browserFormats[type] ?? type);
                  if (!barcode) return;
                  const same = reads.current.barcode === barcode;
                  reads.current = { barcode, count: same ? reads.current.count + 1 : 1 };
                  if (reads.current.count !== READS_NEEDED) return;
                  longPressFeedback();
                  onScan(barcode);
                }
          }
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View pointerEvents='none' style={styles.guide} />
      <View style={styles.torch}>
        <Btn
          icon={FlashlightIcon}
          label={t({ en: 'Flashlight', pl: 'Latarka' })}
          onPress={() => setTorch(!torch)}
          variant={torch ? 'white' : 'outline'}
        />
      </View>
      {bottomNotice}
    </View>
  );
}

/** Turns the camera off while another screen covers the scanner. */
export function ScreenBarcodeCamera(props: BarcodeCameraProps) {
  return useIsFocused() ? <BarcodeCamera {...props} /> : <View style={styles.root} />;
}

function NoPermission() {
  return (
    <View style={styles.permission}>
      <CameraOffIcon color={colors.muted} size={32} />
      <Txt style={styles.center} tone='muted'>
        {t({
          en: 'Allow the camera in the phone settings to scan barcodes.',
          pl: 'Aby skanować kody, zezwól na aparat w ustawieniach telefonu.',
        })}
      </Txt>
      <Btn onPress={() => void Linking.openSettings()} variant='outline'>
        {t({ en: 'Open settings', pl: 'Otwórz ustawienia' })}
      </Btn>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  guide: {
    alignSelf: 'center',
    aspectRatio: 1.7,
    borderColor: 'rgba(255, 255, 255, 0.75)',
    borderRadius: radius.md,
    borderWidth: 2,
    maxWidth: 320,
    width: '78%',
  },
  notice: { bottom: space.sm, left: space.sm, position: 'absolute', right: space.sm },
  permission: { alignItems: 'center', gap: space.md, padding: space.xl },
  root: {
    backgroundColor: '#000000',
    borderRadius: radius.md,
    flex: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  torch: { position: 'absolute', right: space.sm, top: space.sm },
});
