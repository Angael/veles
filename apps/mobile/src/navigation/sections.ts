import type { LucideIcon } from 'lucide-react-native';
import CookingPotIcon from 'lucide-react-native/icons/cooking-pot';
import DumbbellIcon from 'lucide-react-native/icons/dumbbell';
import FlameIcon from 'lucide-react-native/icons/flame';
import LayoutGridIcon from 'lucide-react-native/icons/layout-grid';
import NotebookPenIcon from 'lucide-react-native/icons/notebook-pen';
import ScaleIcon from 'lucide-react-native/icons/scale';
import StickyNoteIcon from 'lucide-react-native/icons/sticky-note';
import { t } from '../i18n';
import type { TabParams } from './navigation';

export type SectionKey = Exclude<keyof TabParams, 'More'>;
type Section = { icon: LucideIcon; label: string };

/** Main parts of the app, with the same names and icons as on the website. */
export const sections: Record<SectionKey, Section> = {
  Body: { icon: ScaleIcon, label: t({ en: 'Body', pl: 'Miary' }) },
  Calories: { icon: FlameIcon, label: t({ en: 'Calories', pl: 'Kalorie' }) },
  Diary: { icon: NotebookPenIcon, label: t({ en: 'Diary', pl: 'Dziennik' }) },
  Notes: { icon: StickyNoteIcon, label: t({ en: 'Notes', pl: 'Notatki' }) },
  Recipes: { icon: CookingPotIcon, label: t({ en: 'Recipes', pl: 'Przepisy' }) },
  Workouts: { icon: DumbbellIcon, label: t({ en: 'Workouts', pl: 'Treningi' }) },
};

export const moreSection: Section = {
  icon: LayoutGridIcon,
  label: t({ en: 'More', pl: 'Więcej' }),
};
