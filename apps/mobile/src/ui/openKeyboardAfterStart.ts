import { Keyboard, TextInput } from 'react-native';

const WINDOW_READY_MS = 700;

/**
 * Android ignores a request for the keyboard while the app window is still opening. A widget button
 * starts the app right on a screen with a focused field, so this asks for the keyboard once more.
 */
export function openKeyboardAfterStart() {
  const timer = setTimeout(() => {
    const field = TextInput.State.currentlyFocusedInput();
    if (!field || Keyboard.isVisible()) return;
    field.blur();
    field.focus();
  }, WINDOW_READY_MS);
  return () => clearTimeout(timer);
}
