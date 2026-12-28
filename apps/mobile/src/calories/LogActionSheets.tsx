import type { CalorieLog } from '@/pages/calories/calories.api';
import { LogsDateSheet } from './LogsDateSheet';
import { MultiplySheet } from './MultiplySheet';
import { ShareSheet } from './ShareSheet';

export type LogAction = { kind: 'copy' | 'move' | 'multiply' | 'share'; logs: CalorieLog[] };

type LogActionSheetsProps = {
  action: LogAction | null;
  date: string;
  onClose: () => void;
  onDone: () => void;
};

/** The form of the chosen action, for one product or for the whole selection. */
export function LogActionSheets({ action, date, onClose, onDone }: LogActionSheetsProps) {
  const kind = action?.kind;
  const logs = action?.logs ?? [];

  return (
    <>
      <MultiplySheet logs={logs} onClose={onClose} onDone={onDone} open={kind === 'multiply'} />
      <LogsDateSheet
        date={date}
        logs={logs}
        mode={kind === 'copy' ? 'copy' : 'move'}
        onClose={onClose}
        onDone={onDone}
        open={kind === 'move' || kind === 'copy'}
      />
      <ShareSheet
        date={date}
        logs={logs}
        onClose={onClose}
        onDone={onDone}
        open={kind === 'share'}
      />
    </>
  );
}
