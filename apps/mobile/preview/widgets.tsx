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

const NAMES = [
  'CaloriesRing',
  'CaloriesScan',
  'CaloriesDay',
  'CaloriesDetails',
  'CaloriesStrip',
  'AddFood',
];

/** One to five columns and one to three rows of a Galaxy S25+ home screen, and a smaller grid. */
const SIZES = [
  [62, 115],
  [62, 239],
  [133, 115],
  [133, 239],
  [133, 363],
  [204, 115],
  [204, 239],
  [275, 115],
  [275, 239],
  [275, 363],
  [346, 239],
  [50, 50],
  [120, 56],
  [172, 100],
  [250, 60],
  [360, 192],
  [172, 192],
] as const;

const samples = NAMES.flatMap((name) =>
  SIZES.map(([width, height], index) => ({
    height,
    name,
    state: index % 2 === 0 ? over : good,
    width,
  })),
);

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
      {samples.map(({ height, name, state, width }) => (
        <View
          key={`${name}-${width}-${height}`}
          nativeID={`${name}-${width}-${height}`}
          style={{ height, width }}
        >
          {drawWidget(name, state, { height, width })}
        </View>
      ))}
    </View>
  );
}

registerRootComponent(WidgetSamples);
