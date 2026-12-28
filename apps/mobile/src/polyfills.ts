import { fastCompare, fastLowerCase, fastNormalize } from './fastText';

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

/** Hermes also has no `Intl.PluralRules`; the shared plural helper only asks for Polish. */
if (!('PluralRules' in Intl)) {
  Object.defineProperty(Intl, 'PluralRules', {
    configurable: true,
    value: class PolishPluralRules {
      select(count: number) {
        if (!Number.isInteger(count)) return 'other';
        if (Math.abs(count) === 1) return 'one';
        const lastDigit = Math.abs(count) % 10;
        const lastTwo = Math.abs(count) % 100;
        const few = lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14);
        return few ? 'few' : 'many';
      }
    },
    writable: true,
  });
}

/** Shared web code uses these methods in loops; see `fastText.ts`. */
Object.defineProperties(String.prototype, {
  localeCompare: {
    configurable: true,
    value(this: string, other: string) {
      return fastCompare(String(this), other);
    },
    writable: true,
  },
  normalize: {
    configurable: true,
    value(this: string, form?: string) {
      return fastNormalize(String(this), form);
    },
    writable: true,
  },
  toLocaleLowerCase: {
    configurable: true,
    value(this: string) {
      return fastLowerCase(String(this));
    },
    writable: true,
  },
});
