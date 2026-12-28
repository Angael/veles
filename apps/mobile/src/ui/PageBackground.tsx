import { StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

/** The page glow of the website: teal at the top left and indigo at the top right. */
export function PageBackground() {
  return (
    <Svg height='100%' pointerEvents='none' style={StyleSheet.absoluteFill} width='100%'>
      <Defs>
        <RadialGradient cx='0%' cy='0%' id='left' r='60%'>
          <Stop offset='0' stopColor='#0e1e27' stopOpacity='1' />
          <Stop offset='1' stopColor='#0e1e27' stopOpacity='0' />
        </RadialGradient>
        <RadialGradient cx='100%' cy='0%' id='right' r='55%'>
          <Stop offset='0' stopColor='#131522' stopOpacity='1' />
          <Stop offset='1' stopColor='#131522' stopOpacity='0' />
        </RadialGradient>
      </Defs>
      <Rect fill={colors.page} height='100%' width='100%' />
      <Rect fill='url(#left)' height='100%' width='100%' />
      <Rect fill='url(#right)' height='100%' width='100%' />
    </Svg>
  );
}
