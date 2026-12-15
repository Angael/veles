// This component catalog may remain intentionally long; keep all component demos together rather than splitting it needlessly.
import {
  CalendarArrowUpIcon,
  ChefHatIcon,
  CopyIcon,
  CopyPlusIcon,
  PlusIcon,
  ScalingIcon,
  SearchIcon,
  SendIcon,
  Trash2Icon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Btn, type BtnSize, type BtnVariant } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { Checkbox } from '@/components/ui/checkbox/Checkbox';
import {
  ContextMenuItem,
  ContextMenuPopup,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu/ContextMenu';
import { DateInput } from '@/components/ui/date-input/DateInput';
import { FormSubmitRow } from '@/components/ui/form-submit-row/FormSubmitRow';
import {
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog/Dialog';
import { DefaultCatchBoundary } from '@/components/app/default-catch-boundary/DefaultCatchBoundary';
import { ErrorCard } from '@/components/ui/error-card/ErrorCard';
import { FloatingButton } from '@/components/ui/floating-button/FloatingButton';
import { ExtraNutrientsInline } from '@/components/ui/extra-nutrients/ExtraNutrientsInline';
import { KcalMacrosForm } from '@/components/ui/kcal-macros-form/KcalMacrosForm';
import { Label } from '@/components/ui/label/Label';
import { List, ListItem } from '@/components/ui/list/List';
import {
  MenuBtn,
  MenuBtnChevron,
  MenuBtnDivider,
  MenuBtnItem,
  MenuBtnPopup,
  MenuBtnRoot,
} from '@/components/ui/menu-btn/MenuBtn';
import { Navbar } from '@/components/app/navbar/Navbar';
import { NotFound } from '@/components/app/not-found/NotFound';
import { PillBtn } from '@/components/ui/pill-btn/PillBtn';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { SeamlessSingleLineTextarea } from '@/components/ui/seamless-single-line-textarea/SeamlessSingleLineTextarea';
import { SeamlessTextarea } from '@/components/ui/seamless-textarea/SeamlessTextarea';
import { SelectInput } from '@/components/ui/select-input/SelectInput';
import { Skeleton } from '@/components/ui/skeleton/Skeleton';
import { SliderInput } from '@/components/ui/slider-input/SliderInput';
import { SelectionBar, SelectionBarAction } from '@/components/ui/selection-bar/SelectionBar';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { TextareaInput } from '@/components/ui/textarea-input/TextareaInput';
import { toastManager } from '@/components/ui/toast/toastManager';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import { Toggle } from '@/components/ui/toggle/Toggle';
import { Tooltip } from '@/components/ui/tooltip/Tooltip';
import css from './ComponentsDemoPage.module.css';
import { PhotosFieldDemo } from './PhotosFieldDemo';
import { TabsDemo } from './TabsDemo';
import { AutocompleteDemo } from './AutocompleteDemo';
import { ScrubDemo } from './ScrubDemo';
import { SwipeToDeleteDemo } from './SwipeToDeleteDemo';
import { CameraDemo } from './CameraDemo';

const SELECT_OPTIONS = [
  { label: 'Less than or equal', value: 'lte' },
  { label: 'More than or equal', value: 'gte' },
] as const;

const LIST_DEMO_FOODS = [
  {
    id: 'smoky-bowl',
    name: 'Smoky chicken bowl',
    quantity: '420 g',
    kcal: 612,
    protein: 48,
    fat: 18,
    carbs: 64,
  },
  {
    id: 'skyr',
    name: 'Blueberry skyr',
    quantity: '180 g',
    kcal: 164,
    protein: 19,
    fat: 1,
    carbs: 20,
  },
  {
    id: 'toast',
    name: 'Avocado toast',
    quantity: '145 g',
    kcal: 328,
    protein: 9,
    fat: 17,
    carbs: 35,
  },
] as const;

const BTN_VARIANTS = [
  { label: 'Main', value: 'main' },
  { label: 'Danger', value: 'danger' },
  { label: 'Outline main', value: 'outlineMain' },
  { label: 'Outline danger', value: 'outlineDanger' },
  { label: 'Outline success', value: 'outlineSuccess' },
  { label: 'White', value: 'white' },
  { label: 'Ghost', value: 'ghost' },
  { label: 'Ghost danger', value: 'ghostDanger' },
  { label: 'Ghost success', value: 'ghostSuccess' },
  { label: 'Text', value: 'text' },
] satisfies DemoProp<BtnVariant>[];

const BTN_SIZES = [
  { label: 'Small', value: 'sm' },
  { label: 'Medium', value: 'md' },
  { label: 'Large', value: 'lg' },
] satisfies DemoProp<BtnSize>[];

type DemoProp<T extends string> = {
  label: string;
  value: T;
};

/** Renders the historical interactive catalog of the app's shared components. */
export function ComponentsDemoPage() {
  const [textValue, setTextValue] = useState('Smoky bowl');
  const [numberValue, setNumberValue] = useState<number | null>(320);
  const [selectValue, setSelectValue] = useState<(typeof SELECT_OPTIONS)[number]['value']>('lte');
  const [btnLoading, setBtnLoading] = useState(false);
  const [sliderValue, setSliderValue] = useState(50);
  const [toggleChecked, setToggleChecked] = useState(true);
  const [selectedFoodId, setSelectedFoodId] = useState<string>(LIST_DEMO_FOODS[0].id);
  const [demoSelecting, setDemoSelecting] = useState(false);

  return (
    <main className={css.page}>
      <h1>Components</h1>

      <section>
        <h2>Btn</h2>
        <label className={css.loaderToggle}>
          <input
            checked={btnLoading}
            onChange={(event) => setBtnLoading(event.target.checked)}
            type='checkbox'
          />
          Show loaders on buttons
        </label>
        <DemoTable
          columns={BTN_SIZES}
          renderCell={({ column, row }) => (
            <Btn
              icon={<PlusIcon aria-hidden='true' size={16} strokeWidth={1.8} />}
              loading={btnLoading}
              size={column.value}
              variant={row.value}
            >
              {row.label}
            </Btn>
          )}
          rows={BTN_VARIANTS}
        />
        <h3>Icon only</h3>
        <DemoTable
          columns={BTN_SIZES}
          renderCell={({ column, row }) => (
            <Btn
              aria-label={`${row.label} ${column.label.toLowerCase()} icon button`}
              icon={<SearchIcon aria-hidden='true' size={16} strokeWidth={1.8} />}
              iconOnly
              loading={btnLoading}
              size={column.value}
              variant={row.value}
            />
          )}
          rows={BTN_VARIANTS}
        />
      </section>

      <section>
        <h2>MenuBtn</h2>
        <MenuBtnRoot>
          <Btn icon={<PlusIcon aria-hidden='true' />} render={<MenuBtn />}>
            Open menu
            <MenuBtnChevron />
          </Btn>
          <MenuBtnPopup
            aria-label='Demo menu'
            description='Reusable popup parts composed with Btn.'
            heading='Demo menu'
          >
            <MenuBtnItem
              description='An item with supporting copy'
              icon={<PlusIcon aria-hidden='true' />}
              label='Primary action'
            />
            <MenuBtnDivider />
            <MenuBtnItem
              description='Items can be separated into groups'
              icon={<SearchIcon aria-hidden='true' />}
              label='Secondary action'
            />
          </MenuBtnPopup>
        </MenuBtnRoot>
      </section>
      <section>
        <h2>ContextMenu</h2>
        <ContextMenuRoot>
          <ContextMenuTrigger className={css.contextMenuDemo}>
            Right click or long press here
          </ContextMenuTrigger>
          <ContextMenuPopup aria-label='Demo context menu'>
            <ContextMenuItem icon={<CopyPlusIcon aria-hidden='true' />} label='Duplicate' />
            <ContextMenuItem disabled icon={<SendIcon aria-hidden='true' />} label='Share' />
            <ContextMenuSeparator />
            <ContextMenuItem
              icon={<Trash2Icon aria-hidden='true' />}
              label='Delete'
              variant='danger'
            />
          </ContextMenuPopup>
        </ContextMenuRoot>
      </section>
      <section>
        <h2>Dialog</h2>
        <DialogRoot>
          <Btn render={<DialogTrigger />} type='button' variant='outlineMain'>
            Open dialog
          </Btn>
          <DialogPopup>
            <DialogTitle>Example dialog</DialogTitle>
            <DialogDescription>
              Use dialogs for focused actions that need an explicit decision.
            </DialogDescription>
            <DialogActions>
              <DialogClose render={<Btn variant='ghost' />}>Cancel</DialogClose>
              <DialogClose render={<Btn />}>OK</DialogClose>
            </DialogActions>
          </DialogPopup>
        </DialogRoot>
      </section>

      <section>
        <h2>PillBtn</h2>
        <PillBtn
          label='Add recipe'
          to='/recipes/add'
          visual={<PlusIcon size={16} strokeWidth={1.8} />}
        />
      </section>

      <section>
        <h2>Toggle</h2>
        <label className={css.toggleDemo}>
          <span>Share calories</span>
          <Toggle checked={toggleChecked} onCheckedChange={setToggleChecked} />
        </label>
      </section>

      <section>
        <h2>Tooltip</h2>
        <Tooltip content='Hover, focus, or long press on touch'>
          <Btn aria-label='Delete' icon={<Trash2Icon />} iconOnly variant='ghost' />
        </Tooltip>
      </section>

      <section>
        <h2>Checkbox</h2>
        <label className={css.toggleDemo}>
          <span>Share with Maya</span>
          <Checkbox defaultChecked />
        </label>
      </section>

      <section>
        <h2>Card</h2>
        <div className={css.cardRow}>
          <Card as='article'>Default card</Card>
          <Card as='article' tone='primary'>
            Primary tone
          </Card>
          <Card as='article' tone='sky'>
            Sky tone
          </Card>
          <Card as='article' tone='danger'>
            Danger tone
          </Card>
          <Card as='article' shadow={false}>
            Card without shadow
          </Card>
        </div>
      </section>

      <section>
        <h2>List</h2>
        <p>
          Compact interactive rows use dividers and selection color instead of individual cards.
        </p>
        <List aria-label='Food results' className={css.foodList}>
          {LIST_DEMO_FOODS.map((food) => (
            <ListItem interactive key={food.id} selected={selectedFoodId === food.id}>
              <button
                aria-pressed={selectedFoodId === food.id}
                className={css.foodListButton}
                onClick={() => setSelectedFoodId(food.id)}
                type='button'
              >
                <span className={css.foodListIdentity}>
                  <strong>{food.name}</strong>
                  <span>{food.quantity}</span>
                </span>
                <span className={css.foodListMacros}>
                  <strong>{food.kcal} kcal</strong>
                  <span>{food.protein} g protein</span>
                  <span>{food.fat} g fat</span>
                  <span>{food.carbs} g carbs</span>
                </span>
              </button>
            </ListItem>
          ))}
        </List>
      </section>

      <section>
        <h2>ErrorCard</h2>
        <ErrorCard
          message='Network request failed in this demo state.'
          title='Could not fetch data'
        />
      </section>

      <PhotosFieldDemo />
      <TabsDemo />
      <CameraDemo />

      <section>
        <h2>TextInput</h2>
        <TextInput
          aria-label='Demo text input'
          onValueChange={setTextValue}
          placeholder='Search recipes'
          type='search'
          value={textValue}
        />
        <div className={css.formGrid}>
          <TextInput aria-label='Small text input' placeholder='size sm' size='sm' />
          <TextInput aria-label='Large text input' placeholder='size lg' size='lg' />
        </div>
      </section>
      <section>
        <h2>TypedForm</h2>
        <TypedForm
          className={css.formGrid}
          onSubmit={(data) => {
            data.string('typedFormDemo');
          }}
        >
          <Label text='Demo field'>
            <TextInput defaultValue='Breakfast' name='typedFormDemo' required />
          </Label>
          <FormSubmitRow>
            <Label text='Date'>
              <DateInput defaultValue='2026-08-08' name='date' required />
            </Label>
            <Btn type='submit'>Submit demo</Btn>
          </FormSubmitRow>
        </TypedForm>
      </section>

      <section>
        <h2>NumberInput</h2>
        <NumberInput
          aria-label='Demo number input'
          max={500}
          min={0}
          onValueChange={setNumberValue}
          placeholder='Calories'
          value={numberValue}
        />
        <div className={css.formGrid}>
          <NumberInput aria-label='Small number input' defaultValue={12} size='sm' />
          <NumberInput aria-label='Large number input' defaultValue={78.4} size='lg' />
        </div>
      </section>

      <section>
        <h2>KcalMacrosForm</h2>
        <KcalMacrosForm
          defaultValues={{
            kcal: 420,
            protein: 32,
            fat: 14,
            carbs: 48,
            saturatedFat: 5,
            salt: 1.2,
            fiber: 6,
          }}
          extraNutrients='shown'
        />
      </section>

      <section>
        <h2>ExtraNutrientsInline</h2>
        <ExtraNutrientsInline values={{ saturatedFat: 5, salt: 1.2, fiber: 6 }} />
      </section>

      <section>
        <h2>SelectInput</h2>
        <SelectInput
          aria-label='Demo select input'
          items={SELECT_OPTIONS}
          onValueChange={(value) => {
            if (value !== null) {
              setSelectValue(value);
            }
          }}
          value={selectValue}
        />
      </section>

      <AutocompleteDemo />
      <ScrubDemo />
      <SwipeToDeleteDemo />

      <section>
        <h2>Navbar</h2>
        <Navbar user={null} />
      </section>

      <section>
        <h2>NotFound</h2>
        <Card>
          <NotFound />
        </Card>
      </section>

      <section>
        <h2>DefaultCatchBoundary</h2>
        <Card>
          <DefaultCatchBoundary
            error={new Error('Demo boundary error')}
            info={{ componentStack: '' }}
            reset={() => {}}
          />
        </Card>
      </section>

      <section>
        <h2>FloatingButton and SelectionBar</h2>
        <p>
          Both stay fixed to the viewport. SelectionBar replaces the FloatingButton while items are
          selected, and takes over the mobile navbar on phones.
        </p>
        <Btn onClick={() => setDemoSelecting((current) => !current)} variant='outlineMain'>
          {demoSelecting ? 'Clear selection' : 'Select 3 items'}
        </Btn>
      </section>

      <section>
        <h2>Labels and inputs</h2>
        <div className={css.formGrid}>
          <Label text='DateInput'>
            <DateInput defaultValue='2026-08-08' />
          </Label>
          <Label text='TextareaInput'>
            <TextareaInput defaultValue='A standard multiline field.' rows={3} />
          </Label>
        </div>
      </section>

      <section>
        <h2>Seamless fields</h2>
        <Card className={css.seamlessCard}>
          <SeamlessSingleLineTextarea
            aria-label='Demo seamless wrapping title'
            defaultValue='Long title that wraps visually but stays one line when saved'
          />
          <SeamlessTextarea
            aria-label='Demo seamless description'
            defaultValue='These controls inherit the surrounding surface instead of drawing their own.'
            rows={3}
          />
        </Card>
      </section>

      <section>
        <h2>Skeleton</h2>
        <Card className={css.skeletonCard}>
          <Skeleton className={css.skeletonTitle} />
          <Skeleton className={css.skeletonLine} />
          <Skeleton className={css.skeletonShortLine} />
        </Card>
      </section>

      <section>
        <h2>SliderInput</h2>
        <SliderInput
          label='Demo percentage'
          max={100}
          min={0}
          onValueChange={setSliderValue}
          value={sliderValue}
        />
      </section>

      <section>
        <h2>Toast</h2>
        <Btn
          onClick={() =>
            toastManager.add({
              description: 'The global provider renders this notification.',
              title: 'Demo toast',
              type: 'success',
            })
          }
          type='button'
          variant='outlineMain'
        >
          Show toast
        </Btn>
        <Btn
          onClick={() =>
            toastManager.add({
              actionProps: { children: 'Refresh', onClick: () => window.location.reload() },
              description: 'Refresh the page to use the latest version.',
              timeout: 0,
              title: 'New version available',
            })
          }
          type='button'
          variant='outlineMain'
        >
          Show toast with action
        </Btn>
      </section>

      {demoSelecting ? (
        <SelectionBar
          aria-label='Selected demo items'
          count={3}
          onClear={() => setDemoSelecting(false)}
          primaryAction={
            <SelectionBarAction icon={<SendIcon aria-hidden='true' />} label='Share' primary />
          }
        >
          <SelectionBarAction icon={<ScalingIcon aria-hidden='true' />} label='Multiply' />
          <SelectionBarAction icon={<CalendarArrowUpIcon aria-hidden='true' />} label='Move' />
          <SelectionBarAction icon={<CopyIcon aria-hidden='true' />} label='Copy' />
          <SelectionBarAction
            icon={<ChefHatIcon aria-hidden='true' />}
            label='Create recipe'
            phoneLabel='Recipe'
          />
          <SelectionBarAction
            icon={<Trash2Icon aria-hidden='true' />}
            label='Delete'
            variant='ghostDanger'
          />
        </SelectionBar>
      ) : (
        <FloatingButton
          icon={<SearchIcon aria-hidden='true' size={18} strokeWidth={1.8} />}
          to='/demo/components'
        >
          Floating action
        </FloatingButton>
      )}
    </main>
  );
}

function DemoTable<RowValue extends string, ColumnValue extends string>({
  columns,
  renderCell,
  rows,
}: {
  columns: DemoProp<ColumnValue>[];
  renderCell: (props: { column: DemoProp<ColumnValue>; row: DemoProp<RowValue> }) => ReactNode;
  rows: DemoProp<RowValue>[];
}) {
  return (
    <div className={css.tableScroller}>
      <div
        className={css.table}
        style={{ gridTemplateColumns: `8rem repeat(${columns.length}, max-content)` }}
      >
        <span aria-hidden='true' />
        {columns.map((column) => (
          <strong key={column.value}>{column.label}</strong>
        ))}
        {rows.map((row) => (
          <div className={css.tableRow} key={row.value}>
            <strong>{row.label}</strong>
            {columns.map((column) => (
              <div key={column.value}>{renderCell({ column, row })}</div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
