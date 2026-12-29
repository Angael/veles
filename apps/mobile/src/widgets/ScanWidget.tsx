import { ActionButton } from './ActionsWidget';
import { type DayProps, KcalBar, MiniWidget, Ring } from './NarrowWidgets';
import { NUTRIENT_ROW, NutrientRows } from './Nutrients';
import { describeDay, Frame } from './widgetParts';

const GAP = 8;
/** A smaller ring has no room for the goal and what is left. */
const FULL_RING = 84;

/** kcal and one large button that opens the barcode scanner; made for a square of two cells. */
export function ScanWidget({ day, height, width }: DayProps) {
  const narrow = width < 100;
  // One small cell has room for only one of them.
  if (narrow && height < 100) return <MiniWidget day={day} height={height} width={width} />;

  const low = height < 80;
  const normalPadding = low ? 8 : 12;
  const padding = narrow ? 6 : normalPadding;
  const inner = width - padding * 2;
  const space = height - padding * 2;
  const frame = { alignItems: 'center', flexGap: GAP, justifyContent: 'center' } as const;

  if (low) {
    const button = Math.min(space, 48);
    return (
      <Frame label={describeDay(day)} padding={padding} style={{ ...frame, flexDirection: 'row' }}>
        <KcalBar day={day} width={inner - button - GAP} />
        <ActionButton height={button} icon='scan' width={button} />
      </Frame>
    );
  }

  const button = Math.min(60, Math.max(36, Math.floor(space * 0.24)));
  const ringSpace = space - button - GAP;
  const ring = Math.min(inner, ringSpace, 180);
  const rowsHeight = NUTRIENT_ROW * 3 + GAP;
  const showRows = !narrow && ringSpace - rowsHeight >= Math.min(inner, 100);
  return (
    <Frame label={describeDay(day)} padding={padding} style={frame}>
      {narrow || ring >= FULL_RING ? (
        <Ring day={day} size={showRows ? Math.min(ring, ringSpace - rowsHeight) : ring} />
      ) : (
        <KcalBar day={day} width={inner} />
      )}
      {showRows ? <NutrientRows day={day} extras={false} width={Math.min(inner, 200)} /> : null}
      <ActionButton height={button} icon='scan' width={inner} />
    </Frame>
  );
}
