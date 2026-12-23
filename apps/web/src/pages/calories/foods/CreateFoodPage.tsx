import { CreateFoodForms } from './CreateFoodForms';
import { useRestoredFoodDraft } from './useFoodDraft';

type Props = {
  barcode?: string;
  date: string;
  log: boolean;
  manual: boolean;
  name?: string;
  userId: string;
};

/** Continues the unfinished product saved on this device, or starts a new one. */
export function CreateFoodPage({ barcode, manual, name, userId, ...props }: Props) {
  const restored = useRestoredFoodDraft(userId, { barcode, manual, name });
  // The forms read their first values once, so they wait for the draft (a few ms).
  if (restored === undefined) return null;
  return (
    <CreateFoodForms
      barcode={barcode}
      manual={manual}
      name={name}
      restored={restored}
      userId={userId}
      {...props}
    />
  );
}
