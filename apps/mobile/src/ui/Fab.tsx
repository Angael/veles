import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { space } from '../theme';
import { Btn } from './Btn';
import { DOCK_CLEARANCE } from './dockMetrics';

type FabProps = { children: string; icon: LucideIcon; onPress: () => void };

/** Main action of a section, in thumb reach above the dock. */
export function Fab({ children, icon, onPress }: FabProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { bottom: insets.bottom + DOCK_CLEARANCE + space.sm }]}>
      <Btn icon={icon} onPress={onPress} size='lg' style={styles.button}>
        {children}
      </Btn>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { elevation: 8 },
  root: { position: 'absolute', right: space.md },
});
