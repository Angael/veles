const files = new Map<string, unknown>([['session.json', { signedIn: true }]]);

export function jsonFile(name: string) {
  return {
    read: (): unknown => files.get(name) ?? null,
    remove: () => files.delete(name),
    write: (value: unknown) => files.set(name, value),
  };
}
