import { File, Paths } from 'expo-file-system';

/**
 * One JSON value in the app's private storage. Reading is synchronous, so the first screen can show
 * saved data at once. A missing or damaged file reads as null.
 */
export function jsonFile(name: string) {
  const file = new File(Paths.document, name);

  return {
    read(): unknown {
      try {
        return file.exists ? JSON.parse(file.textSync()) : null;
      } catch {
        return null;
      }
    },
    remove() {
      if (file.exists) file.delete();
    },
    write(value: unknown) {
      file.writeSync(JSON.stringify(value));
    },
  };
}
