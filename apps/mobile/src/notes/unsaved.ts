import { jsonFile } from '../api/jsonFile';

const file = jsonFile('unsaved-notes.json');
let texts = (file.read() ?? {}) as Record<string, string>;

function write(next: Record<string, string>) {
  texts = next;
  if (Object.keys(next).length > 0) file.write(next);
  else file.remove();
}

/**
 * Typed text that the server does not have yet. It stays on the phone until it is saved, also when
 * there is no connection or Android closes the app; the field shows it again when it opens.
 */
export const unsavedTexts = {
  clear: () => write({}),
  get: (key: string) => texts[key] ?? null,
  remove(key: string) {
    if (!(key in texts)) return;
    write(Object.fromEntries(Object.entries(texts).filter(([other]) => other !== key)));
  },
  set: (key: string, text: string) => write({ ...texts, [key]: text }),
};
