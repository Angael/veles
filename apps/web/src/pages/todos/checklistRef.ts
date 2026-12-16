import { swipeableListRef } from '@/components/ui/swipe-to-delete/swipeableList';

/** Saved and draft checklists share one swipe hint. */
export const checklistRef = swipeableListRef('checklist', 'reorder');
