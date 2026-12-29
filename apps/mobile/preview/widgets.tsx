import '../src/polyfills';
import { registerRootComponent } from 'expo';
import { View } from 'react-native';
import { drawWidget } from '../src/widgets/CalorieWidgets';
import type { WidgetState } from '../src/widgets/widgetDay';

const day = (kcal: number, protein: number, fat: number, carbs: number): WidgetState => ({
  day: {
    goal: { carbs: 180, fat: 60, fiber: 27, kcal: 1900, protein: 160, salt: 5, saturatedFat: 21 },
    totals: { carbs, fat, fiber: 22, kcal, protein, salt: fat / 14, saturatedFat: fat / 3 },
  },
  status: 'ready',
});

const good = day(1240, 104, 48, 121);
const over = day(2210, 93, 71, 259);

/** Sizes of a Galaxy S25+ home screen, and smaller ones. */
const samples: [name: string, width: number, height: number, state: WidgetState][] = [
  ['CaloriesRing', 172, 192, good],
  ['CaloriesRing', 150, 150, over],
  ['CaloriesDay', 360, 192, good],
  ['CaloriesDay', 320, 150, over],
  ['CaloriesDetails', 360, 292, good],
  ['CaloriesDetails', 320, 200, over],
  ['CaloriesStrip', 360, 84, good],
  ['CaloriesStrip', 320, 76, over],
  ['AddFood', 360, 84, good],
  ['AddFood', 300, 60, good],
  ['CaloriesRing', 172, 100, { status: 'signedOut' }],
  ['CaloriesDay', 172, 100, { status: 'noData' }],
];

/** All home screen widgets on one page, to check how they look without a phone. */
function WidgetSamples() {
  return (
    <View
      style={{
        backgroundColor: '#3b4a5c',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 14,
        padding: 14,
      }}
    >
      {samples.map(([name, width, height, state]) => (
        <View
          key={`${name}-${width}-${height}`}
          nativeID={`${name}-${width}`}
          style={{ height, width }}
        >
          {drawWidget(name, state, { height, width })}
        </View>
      ))}
    </View>
  );
}

registerRootComponent(WidgetSamples);
