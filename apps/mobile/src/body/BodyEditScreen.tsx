import { useQuery } from '@tanstack/react-query';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { BODY_PHOTO_MAX_COUNT } from '@/pages/body/entry/bodyEntryForm';
import { MEASUREMENT_SITE_KEYS } from '@/pages/body/measurements/measurementSites';
import type { ApiOutput } from '../api/callApi';
import { formatDate, formatNumber, t } from '../i18n';
import { navigationRef, type ScreenProps } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { confirm } from '../ui/confirm';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { type FormPhoto, PhotosField } from '../ui/PhotosField';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import {
  bodyDayQueryOptions,
  useDeleteBodyDayMutation,
  useUpdateBodyEntryMutation,
} from './body.query';
import { bodyFormProblem, MAX_WEIGHT_KG, toBodyFormData } from './bodyForm';
import { KG_DIGITS } from './bodyMetrics';
import { MeasurementFields, type MeasurementValues } from './MeasurementFields';

export function BodyEditScreen({ route }: ScreenProps<'BodyEdit'>) {
  const { data, error, refetch } = useQuery(bodyDayQueryOptions(route.params.date));

  return (
    <Screen title={t({ en: 'Edit day', pl: 'Edytuj dzień' })}>
      {data ? <EditForm day={data} /> : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

/** The saved form replaces the day, so an emptied field is deleted, and an empty form is no day. */
function EditForm({ day }: { day: NonNullable<ApiOutput<'getBodyDay'>> }) {
  const [weightKg, setWeightKg] = useState(day.weightKg);
  const [measurements, setMeasurements] = useState<MeasurementValues>(day.measurements);
  const [photos, setPhotos] = useState<FormPhoto[]>(() =>
    day.photos.map(({ id, url }) => ({ id, uri: url ?? '' })),
  );
  const [sites, setSites] = useState(() =>
    MEASUREMENT_SITE_KEYS.filter(
      (site) =>
        day.previousMeasurements[site] !== undefined || day.measurements[site] !== undefined,
    ),
  );
  const [problem, setProblem] = useState<string | null>(null);
  const { markDirty, markSaved } = useDiscardGuard();
  const update = useUpdateBodyEntryMutation();
  const remove = useDeleteBodyDayMutation();

  /** A deleted day has no page any more, so leave to the overview. */
  function leave(dayExists: boolean) {
    markSaved();
    if (dayExists) navigationRef.goBack();
    else navigationRef.navigate('Tabs', { screen: 'Body' });
  }

  const confirmDelete = () =>
    confirm({
      action: t({ en: 'Delete', pl: 'Usuń' }),
      title: t({
        en: 'Delete this day’s weight, measurements, and photos?',
        pl: 'Usunąć wagę, obwody i zdjęcia z tego dnia?',
      }),
    });

  async function save() {
    const values = { date: day.date, measurements, photos, weightKg };
    const nextProblem = bodyFormProblem(values);
    setProblem(nextProblem);
    if (nextProblem) return;

    const isEmpty =
      weightKg === null &&
      photos.length === 0 &&
      !Object.values(measurements).some((cm) => typeof cm === 'number');
    if (isEmpty && !(await confirmDelete())) return;
    update.mutate(toBodyFormData(values), { onSuccess: ({ dayExists }) => leave(dayExists) });
  }

  return (
    <Card>
      <Txt tone='muted'>
        {formatDate(day.date, { day: 'numeric', month: 'long', weekday: 'long', year: 'numeric' })}
      </Txt>
      <Field label={t({ en: 'Weight', pl: 'Waga' })}>
        <NumberField
          label={t({ en: 'Weight', pl: 'Waga' })}
          max={MAX_WEIGHT_KG}
          onChange={(value) => {
            markDirty();
            setWeightKg(value);
          }}
          placeholder={
            day.previousWeightKg === null ? '0' : formatNumber(day.previousWeightKg, KG_DIGITS)
          }
          step={0.1}
          suffix='kg'
          value={weightKg}
        />
      </Field>
      <MeasurementFields
        onAddSite={(site) => setSites((current) => [...current, site])}
        onChange={(site, cm) => {
          markDirty();
          setMeasurements((current) => ({ ...current, [site]: cm }));
        }}
        placeholders={day.previousMeasurements}
        sites={sites}
        values={measurements}
      />
      <PhotosField
        max={BODY_PHOTO_MAX_COUNT}
        onChange={(next) => {
          markDirty();
          setPhotos(next);
        }}
        photos={photos}
      />
      {problem ? <ErrorText>{problem}</ErrorText> : null}
      <Btn loading={update.isPending} onPress={() => void save()} size='lg'>
        {t({ en: 'Save', pl: 'Zapisz' })}
      </Btn>
      <Btn
        icon={Trash2Icon}
        loading={remove.isPending}
        onPress={() =>
          void confirmDelete().then((confirmed) => {
            if (confirmed) remove.mutate(day.date, { onSuccess: () => leave(false) });
          })
        }
        variant='ghostDanger'
      >
        {t({ en: 'Delete day', pl: 'Usuń dzień' })}
      </Btn>
    </Card>
  );
}
