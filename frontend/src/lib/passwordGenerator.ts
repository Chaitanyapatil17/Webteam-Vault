/**
 * Cryptographically Secure Password Generator with Rejection Sampling
 *
 * Uses window.crypto.getRandomValues() and rejection sampling to guarantee
 * zero modulo bias across arbitrarily-sized character sets.
 */

export interface PasswordGeneratorOptions {
  length?: number;
  includeUppercase?: boolean;
  includeLowercase?: boolean;
  includeNumbers?: boolean;
  includeSymbols?: boolean;
  excludeAmbiguous?: boolean;
}

const UPPERCASE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE_CHARS = 'abcdefghijklmnopqrstuvwxyz';
const NUMBER_CHARS = '0123456789';
const SYMBOL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
const AMBIGUOUS_CHARS = new Set(['l', '1', 'I', 'O', '0', 'o']);

/**
 * Select a random character from a charset using rejection sampling (no modulo bias)
 */
function getRandomCharFromSet(charset: string): string {
  if (charset.length === 0) return '';
  const charsetLength = charset.length;
  // Maximum value that fits evenly into charsetLength slices of a 32-bit unsigned integer (2^32 = 4294967296)
  const maxValid = Math.floor(0x100000000 / charsetLength) * charsetLength;
  const buffer = new Uint32Array(1);

  while (true) {
    window.crypto.getRandomValues(buffer);
    const val = buffer[0];
    if (val < maxValid) {
      return charset[val % charsetLength];
    }
  }
}

/**
 * Shuffle an array of characters in-place using Fisher-Yates and cryptographic randomness
 */
function secureShuffle(chars: string[]): string[] {
  const buffer = new Uint32Array(1);
  for (let i = chars.length - 1; i > 0; i--) {
    const range = i + 1;
    const maxValid = Math.floor(0x100000000 / range) * range;
    let j = 0;
    while (true) {
      window.crypto.getRandomValues(buffer);
      if (buffer[0] < maxValid) {
        j = buffer[0] % range;
        break;
      }
    }
    const temp = chars[i];
    chars[i] = chars[j];
    chars[j] = temp;
  }
  return chars;
}

export function generateSecurePassword(options: PasswordGeneratorOptions = {}): string {
  const {
    length = 16,
    includeUppercase = true,
    includeLowercase = true,
    includeNumbers = true,
    includeSymbols = true,
    excludeAmbiguous = false,
  } = options;

  const targetLength = Math.max(8, Math.min(64, length));

  let uppercase = UPPERCASE_CHARS;
  let lowercase = LOWERCASE_CHARS;
  let numbers = NUMBER_CHARS;
  let symbols = SYMBOL_CHARS;

  if (excludeAmbiguous) {
    uppercase = uppercase.split('').filter((c) => !AMBIGUOUS_CHARS.has(c)).join('');
    lowercase = lowercase.split('').filter((c) => !AMBIGUOUS_CHARS.has(c)).join('');
    numbers = numbers.split('').filter((c) => !AMBIGUOUS_CHARS.has(c)).join('');
  }

  const selectedSets: string[] = [];
  if (includeUppercase && uppercase.length > 0) selectedSets.push(uppercase);
  if (includeLowercase && lowercase.length > 0) selectedSets.push(lowercase);
  if (includeNumbers && numbers.length > 0) selectedSets.push(numbers);
  if (includeSymbols && symbols.length > 0) selectedSets.push(symbols);

  // Default to alphanumeric if nothing selected
  if (selectedSets.length === 0) {
    selectedSets.push(lowercase, uppercase, numbers);
  }

  const fullCharset = selectedSets.join('');
  const passwordChars: string[] = [];

  // Guarantee at least one character from each selected set
  for (const set of selectedSets) {
    passwordChars.push(getRandomCharFromSet(set));
  }

  // Fill remainder using the combined charset
  while (passwordChars.length < targetLength) {
    passwordChars.push(getRandomCharFromSet(fullCharset));
  }

  // Securely shuffle to randomize guaranteed set positions
  return secureShuffle(passwordChars).join('');
}
