import { FlexWidget, SvgWidget } from 'react-native-android-widget';
import { t } from '../i18n';
import { colors } from '../theme';
import { Frame, Label, openLink } from './widgetParts';
import { iconSvg, type WidgetIcon } from './widgetSvg';

const ACTIONS: { icon: WidgetIcon; label: string; short: string }[] = [
  {
    icon: 'search',
    label: t({ en: 'Search food', pl: 'Szukaj jedzenia' }),
    short: t({ en: 'Search', pl: 'Szukaj' }),
  },
  {
    icon: 'scan',
    label: t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' }),
    short: t({ en: 'Scan', pl: 'Skanuj' }),
  },
  {
    icon: 'camera',
    label: t({ en: 'Log from photos', pl: 'Dodaj ze zdjęć' }),
    short: t({ en: 'Photo', pl: 'Zdjęcie' }),
  },
  {
    icon: 'quickAdd',
    label: t({ en: 'Quick add', pl: 'Szybkie dodawanie' }),
    short: 'kcal',
  },
];

const GAP = 6;
/** Smallest button that a thumb can hit. */
const MIN_BUTTON = 36;

type ActionButtonsProps = { columns?: number; height: number; rows?: number; width: number };

/** Ways to add food; each opens its screen at once. `height` is of one button. */
export function ActionButtons({ columns = 4, height, rows = 1, width }: ActionButtonsProps) {
  const button = Math.floor((width - GAP * (columns - 1)) / columns);
  const showLabels = height >= 46 && button >= 50;
  return (
    <FlexWidget style={{ flexGap: GAP, width }}>
      {Array.from({ length: rows }, (_, row) => (
        <FlexWidget key={row} style={{ flexDirection: 'row', flexGap: GAP, width }}>
          {ACTIONS.slice(row * columns, (row + 1) * columns).map(({ icon, label, short }) => (
            <FlexWidget
              {...openLink(icon)}
              accessibilityLabel={label}
              key={icon}
              style={{
                alignItems: 'center',
                backgroundColor: '#1c2a36',
                borderRadius: 14,
                flexGap: 3,
                height,
                justifyContent: 'center',
                width: button,
              }}
            >
              <SvgWidget style={{ height: 20, width: 20 }} svg={iconSvg(icon)} />
              {showLabels ? (
                <Label color={colors.text} size={11} weight='Medium'>
                  {short}
                </Label>
              ) : null}
            </FlexWidget>
          ))}
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}

const fit = (space: number) => Math.max(1, Math.floor((space + GAP) / (MIN_BUTTON + GAP)));

/** Only buttons to add food: one row, a square, or a column; a tiny widget keeps the first ones. */
export function ActionsWidget({ height, width }: { height: number; width: number }) {
  const padding = Math.min(height, width) < 80 ? 6 : 10;
  const space = height - padding * 2;
  const maxRows = fit(space);
  const maxColumns = Math.min(ACTIONS.length, fit(width - padding * 2));
  // Two rows fill a high widget; three buttons above one would look broken.
  const square = maxRows > 1 && (maxColumns === 3 || height > width * 0.8);
  const columns = square ? Math.min(2, maxColumns) : maxColumns;
  const rows = Math.min(maxRows, Math.ceil(ACTIONS.length / columns));
  return (
    <Frame label='Veles' padding={padding} style={{ justifyContent: 'center' }}>
      <ActionButtons
        columns={columns}
        height={Math.min(96, Math.floor((space - GAP * (rows - 1)) / rows))}
        rows={rows}
        width={width - padding * 2}
      />
    </Frame>
  );
}
