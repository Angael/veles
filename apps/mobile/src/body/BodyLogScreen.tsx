import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { BODY_PHOTO_MAX_COUNT } from '@/pages/body/entry/bodyEntryForm';
import { type BodyValues, useBodyLogState } from '@/pages/body/entry/bodyLogState';
import { MEASUREMENT_SITE_KEYS } from '@/pages/body/measurements/measurementSites';
import type { ApiOutput } from '../api/callApi';
import { t, toLocalDate } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { type FormPhoto, PhotosField } from '../ui/PhotosField';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { bodyOverviewQueryOptions, useAddBodyEntryMutation } from './body.query';
import { bodyFormProblem, MAX_WEIGHT_KG, toBodyFormData } from './bodyForm';
import { latestValues, toSeriesByMetric, valuesOn } from './bodySeries';
import { MeasurementFields } from './MeasurementFields';

/** Logs weight, tape sites, and photos for today or a missed day. */
export function BodyLogScreen() {
  const { data, error, refetch } = useQuery(bodyOverviewQueryOptions);

  return (
    <Screen title={t({ en: 'Log body', pl: 'Zapisz pomiary' })}>
      {data ? <LogForm overview={data} /> : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

/** Another date starts the fields again from what that date has saved. */
function LogForm({ overview }: { overview: ApiOutput<'getBodyOverview'> }) {
  const [date, setDate] = useState(() => toLocalDate(new Date()));
  const [photos, setPhotos] = useState<FormPhoto[]>([]);
  const { markDirty, markSaved } = useDiscardGuard();
  const series = useMemo(() => toSeriesByMetric(overview), [overview]);

  return (
    <Card>
      <DateField max={toLocalDate(new Date())} onChange={setDate} value={date} />
      <LogFields
        date={date}
        key={date}
        latest={latestValues(series)}
        onDirty={markDirty}
        onPhotosChange={(next) => {
          markDirty();
          setPhotos(next);
        }}
        onSaved={() => {
          markSaved();
          nav.back();
        }}
        photos={photos}
        saved={valuesOn(date, overview)}
        tracked={MEASUREMENT_SITE_KEYS.filter((site) => series.has(site))}
      />
    </Card>
  );
}

type LogFieldsProps = {
  date: string;
  latest: BodyValues;
  onDirty: () => void;
  onPhotosChange: (photos: FormPhoto[]) => void;
  onSaved: () => void;
  photos: FormPhoto[];
  saved: BodyValues;
  tracked: (typeof MEASUREMENT_SITE_KEYS)[number][];
};

/** Fields start at the last values in gray; only the ones the user changes are saved. */
function LogFields(props: LogFieldsProps) {
  const { date, latest, onDirty, onPhotosChange, onSaved, photos, saved, tracked } = props;
  const log = useBodyLogState(latest, saved, tracked);
  const mutation = useAddBodyEntryMutation();
  const [problem, setProblem] = useState<string | null>(null);

  function save() {
    const values = {
      date,
      measurements: Object.fromEntries(
        MEASUREMENT_SITE_KEYS.filter((site) => log.touched.has(site)).map((site) => [
          site,
          log.measurements[site] ?? null,
        ]),
      ),
      photos,
      weightKg: log.touched.has('weight') ? log.weightKg : null,
    };
    const filled =
      values.weightKg !== null ||
      photos.length > 0 ||
      Object.values(values.measurements).some((cm) => typeof cm === 'number');
    const nextProblem = filled
      ? bodyFormProblem(values)
      : t({
          en: 'Change a value or add a photo first.',
          pl: 'Najpierw zmień wartość albo dodaj zdjęcie.',
        });
    setProblem(nextProblem);
    if (!nextProblem) mutation.mutate(toBodyFormData(values), { onSuccess: onSaved });
  }

  return (
    <>
      <Field label={t({ en: 'Weight', pl: 'Waga' })}>
        <NumberField
          label={t({ en: 'Weight', pl: 'Waga' })}
          max={MAX_WEIGHT_KG}
          onChange={(value) => {
            onDirty();
            log.setWeight(value);
          }}
          placeholder='0'
          step={0.1}
          suffix='kg'
          untouched={!log.touched.has('weight')}
          value={log.weightKg}
        />
      </Field>
      <MeasurementFields
        onAddSite={log.addSite}
        onChange={(site, cm) => {
          onDirty();
          log.setMeasurement(site, cm);
        }}
        placeholders={latest.measurements}
        sites={log.sites}
        untouched={log.untouchedSites}
        values={log.measurements}
      />
      <PhotosField max={BODY_PHOTO_MAX_COUNT} onChange={onPhotosChange} photos={photos} />
      {problem ? <ErrorText>{problem}</ErrorText> : null}
      <Btn loading={mutation.isPending} onPress={save} size='lg'>
        {t({ en: 'Save', pl: 'Zapisz' })}
      </Btn>
    </>
  );
}
