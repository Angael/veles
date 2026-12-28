/** The app's JavaScript engine (Hermes) has no `toSorted` yet; shared web code uses it. */
if (!('toSorted' in Array.prototype)) {
  Object.defineProperty(Array.prototype, 'toSorted', {
    configurable: true,
    value: function toSorted<T>(this: T[], compare?: (a: T, b: T) => number) {
      // oxlint-disable-next-line unicorn/no-array-sort -- This is the replacement for toSorted.
      return [...this].sort(compare);
    },
    writable: true,
  });
}
