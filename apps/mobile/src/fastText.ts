/**
 * The app's JavaScript engine (Hermes) asks Android's Java code for each `localeCompare`,
 * `normalize`, and `toLocaleLowerCase`. One call is fine, but a food search makes thousands per
 * typed letter, which froze the screen for seconds. These versions stay inside the engine and ask
 * Java once per unusual letter.
 */

const ASCII = 0x80;
/** Below the first combining mark every character is already in its composed (NFC) form. */
const COMPOSED = 0x300;

function allBelow(text: string, limit: number) {
  for (let index = 0; index < text.length; index += 1) {
    if (text.charCodeAt(index) >= limit) return false;
  }
  return true;
}

// oxlint-disable-next-line typescript/unbound-method -- Called below with the text as `this`.
const nativeNormalize = String.prototype.normalize;

/** Remembers the result for each character, because texts reuse the same few unusual ones. */
function perCharacter(convert: (character: string) => string) {
  const known = new Map<string, string>();
  return (text: string) => {
    let result = '';
    for (const character of text) {
      let converted = known.get(character);
      if (converted === undefined) {
        converted = convert(character);
        known.set(character, converted);
      }
      result += converted;
    }
    return result;
  };
}

const decompose = perCharacter((character) => nativeNormalize.call(character, 'NFD'));
const lowerCase = perCharacter((character) => character.toLowerCase());

export function fastNormalize(text: string, form = 'NFC') {
  if (allBelow(text, ASCII)) return text;
  if (allBelow(text, COMPOSED)) {
    if (form === 'NFC') return text;
    if (form === 'NFD') return decompose(text);
  }
  return nativeNormalize.call(text, form);
}

export function fastLowerCase(text: string) {
  return allBelow(text, ASCII) ? text.toLowerCase() : lowerCase(text);
}

const POLISH_ALPHABET = 'aąbcćdeęfghijklłmnńoópqrsśtuvwxyzźż';
const LETTERS = 1000;
const weights = new Map<string, number>();

/** Signs first, then digits, then letters in Polish order; other accents count as the plain letter. */
function weightOf(character: string) {
  let weight = weights.get(character);
  if (weight === undefined) {
    const letter = character.toLowerCase();
    const plain = decompose(letter).charAt(0);
    const known = POLISH_ALPHABET.indexOf(letter);
    const position = known < 0 ? POLISH_ALPHABET.indexOf(plain) : known;
    if (position >= 0) weight = LETTERS + position;
    else if (letter >= '0' && letter <= '9') weight = LETTERS - 10 + Number(letter);
    else weight = Math.min(letter.charCodeAt(0), 900) + (letter > '\u007f' ? 2 * LETTERS : 0);
    weights.set(character, weight);
  }
  return weight;
}

/** Alphabetical order without looking at capital letters, unless nothing else differs. */
export function fastCompare(first: string, second: string) {
  if (first === second) return 0;
  const length = Math.min(first.length, second.length);
  for (let index = 0; index < length; index += 1) {
    const difference = weightOf(first.charAt(index)) - weightOf(second.charAt(index));
    if (difference !== 0) return difference < 0 ? -1 : 1;
  }
  if (first.length !== second.length) return first.length < second.length ? -1 : 1;
  // The same letters: small ones first, as `localeCompare` does.
  return first > second ? -1 : 1;
}
