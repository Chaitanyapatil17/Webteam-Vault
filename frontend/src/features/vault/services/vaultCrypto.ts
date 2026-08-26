/**
 * Vault Cryptography Service
 *
 * Implements client-side AES-256-GCM encryption with PBKDF2-HMAC-SHA-256 key derivation.
 *
 * Architecture:
 * - PBKDF2: 600,000 iterations with 128-bit salt -> 256-bit AES-GCM CryptoKey.
 * - AES-GCM: 96-bit (12-byte) random IV per encryption.
 * - Versioned Payload: v1:<base64(iv)>:<base64(ciphertextWithAuthTag)>
 *
 * Plaintext Tradeoff:
 * Metadata (title, username, websiteUrl, type, favorite, folderId, timestamps) is visible
 * to the backend to enable performant server-side indexing and searching.
 * The secret payload (password, notes, card details, identity details) is encrypted in the browser.
 */

const PBKDF2_ITERATIONS = 600000;
const PBKDF2_HASH = 'SHA-256';
const AES_KEY_LENGTH = 256;
const GCM_IV_LENGTH = 12; // 96 bits recommended for AES-GCM

/**
 * Generate a cryptographically random 128-bit salt (hex string)
 */
export function generateRandomSalt(): string {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Convert string/hex salt to ArrayBuffer for Web Crypto
 */
function parseSalt(salt: string): ArrayBuffer {
  // If hex string (32 characters = 16 bytes)
  if (/^[0-9a-fA-F]{32}$/.test(salt)) {
    const match = salt.match(/.{1,2}/g);
    if (match) {
      const u8 = new Uint8Array(match.map((byte) => parseInt(byte, 16)));
      return u8.buffer;
    }
  }
  // Otherwise UTF-8 encode
  return new TextEncoder().encode(salt).buffer;
}

/**
 * Convert ArrayBuffer to Base64 string
 */
function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

/**
 * Convert Base64 string to ArrayBuffer
 */
function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Convert ArrayBuffer to Hex string
 */
function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Derive raw 256-bit MasterKey bits from Master Password and VaultSalt via PBKDF2 (600,000 rounds)
 */
export async function deriveMasterKeyBuffer(password: string, salt: string): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const saltBuffer = parseSalt(salt);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  return await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: PBKDF2_HASH,
    },
    keyMaterial,
    AES_KEY_LENGTH // 256 bits
  );
}

/**
 * Derive AES-256-GCM VaultKey from Master Password using PBKDF2 (600,000 iterations).
 * Kept in volatile browser memory; never sent to server.
 */
export async function deriveVaultKey(password: string, salt: string): Promise<CryptoKey> {
  const masterKeyBuffer = await deriveMasterKeyBuffer(password, salt);
  return await window.crypto.subtle.importKey(
    'raw',
    masterKeyBuffer,
    {
      name: 'AES-GCM',
      length: AES_KEY_LENGTH,
    },
    false, // Non-extractable
    ['encrypt', 'decrypt']
  );
}

/**
 * Derive client-side AuthHash from MasterKey + Master Password (1 round PBKDF2-HMAC-SHA-256).
 * Only this derived authentication proof is transmitted to the server.
 */
export async function deriveAuthHash(password: string, salt: string): Promise<string> {
  const masterKeyBuffer = await deriveMasterKeyBuffer(password, salt);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    masterKeyBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);

  const authBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: passwordBuffer,
      iterations: 1,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return bufferToHex(authBits);
}

/**
 * Simultaneously derive the in-memory VaultKey and authentication AuthHash.
 */
export async function deriveMasterKeyAndAuthHash(
  password: string,
  salt: string
): Promise<{ vaultKey: CryptoKey; authHash: string }> {
  const masterKeyBuffer = await deriveMasterKeyBuffer(password, salt);

  const vaultKey = await window.crypto.subtle.importKey(
    'raw',
    masterKeyBuffer,
    {
      name: 'AES-GCM',
      length: AES_KEY_LENGTH,
    },
    false,
    ['encrypt', 'decrypt']
  );

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    masterKeyBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);

  const authBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: passwordBuffer,
      iterations: 1,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  const authHash = bufferToHex(authBits);

  if (import.meta.env.DEV) {
    const fingerprint = authHash.slice(0, 6) + '...' + authHash.slice(-6);
    console.log(`[VAULT-CRYPTO-DIAGNOSTIC] Derived AuthHash (length: ${authHash.length}, fingerprint: ${fingerprint}, salt length: ${salt.length})`);
  }

  return {
    vaultKey,
    authHash,
  };
}

/**
 * Encrypt a secrets object using AES-256-GCM
 * Output format: v1:<base64-iv>:<base64-ciphertext-with-tag>
 */
export async function encryptSecrets(payload: object, key: CryptoKey): Promise<string> {
  const encoder = new TextEncoder();
  const plaintextBuffer = encoder.encode(JSON.stringify(payload));

  // Generate fresh random 96-bit IV for every encryption
  const iv = new Uint8Array(GCM_IV_LENGTH);
  window.crypto.getRandomValues(iv);

  // Encrypt with AES-GCM (Web Crypto automatically appends 128-bit auth tag)
  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    key,
    plaintextBuffer
  );

  const ivBase64 = bufferToBase64(iv.buffer);
  const ciphertextBase64 = bufferToBase64(ciphertextBuffer);

  return `v1:${ivBase64}:${ciphertextBase64}`;
}

/**
 * Decrypt a versioned AES-256-GCM encrypted payload
 */
export async function decryptSecrets<T = Record<string, unknown>>(
  encryptedData: string,
  key: CryptoKey
): Promise<T> {
  if (!encryptedData || typeof encryptedData !== 'string') {
    throw new Error('Encrypted data is missing or invalid');
  }

  const parts = encryptedData.split(':');

  // Validate version header
  if (parts.length !== 3 || parts[0] !== 'v1') {
    throw new Error(
      `Unsupported encryption format or version: "${parts[0]}". Expected "v1".`
    );
  }

  const [, ivBase64, ciphertextBase64] = parts;

  try {
    const iv = base64ToBuffer(ivBase64);
    const ciphertext = base64ToBuffer(ciphertextBase64);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(iv),
      },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    const jsonString = decoder.decode(decryptedBuffer);

    return JSON.parse(jsonString) as T;
  } catch {
    throw new Error('Decryption failed. The master password or encryption key may be incorrect.');
  }
}
