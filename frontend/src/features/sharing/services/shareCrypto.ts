/**
 * Client-Side End-to-End Encrypted Sharing Cryptography Service
 *
 * Architecture:
 * - Asymmetric Keypairs: 2048-bit RSA-OAEP with SHA-256 hash.
 * - Private Key Protection: Encrypted in browser with user's VaultKey (AES-GCM 256-bit) and stored on server.
 * - Share Payload: Encrypted with a fresh 256-bit AES-GCM key, which is wrapped with the recipient's RSA-OAEP public key.
 * - Format for Private Key: v1:<base64(iv)>:<base64(ciphertextWithTag)>
 * - Format for Share Payload: v1:<base64(wrappedKey)>:<base64(iv)>:<base64(ciphertextWithTag)>
 *
 * Zero Backend Plaintext:
 * The backend only routes and persists ciphertext strings. Plaintext secrets and decrypted keys exist only in volatile browser memory.
 */

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Generate a 2048-bit RSA-OAEP keypair for client-side sharing
 */
export async function generateUserKeyPair(): Promise<CryptoKeyPair> {
  return await window.crypto.subtle.generateKey(
    {
      name: 'RSA-OAEP',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]), // 65537
      hash: 'SHA-256',
    },
    true, // extractable so we can export/encrypt
    ['encrypt', 'decrypt', 'wrapKey', 'unwrapKey']
  );
}

/**
 * Export RSA public key to base64 SPKI format
 */
export async function exportPublicKey(key: CryptoKey): Promise<string> {
  const spki = await window.crypto.subtle.exportKey('spki', key);
  return bufferToBase64(spki);
}

/**
 * Import RSA public key from base64 SPKI format
 */
export async function importPublicKey(base64: string): Promise<CryptoKey> {
  const spki = base64ToBuffer(base64);
  return await window.crypto.subtle.importKey(
    'spki',
    spki,
    {
      name: 'RSA-OAEP',
      hash: 'SHA-256',
    },
    true,
    ['encrypt', 'wrapKey']
  );
}

/**
 * Encrypt private RSA key using the user's 256-bit AES-GCM VaultKey
 */
export async function encryptPrivateKey(
  privateKey: CryptoKey,
  vaultKey: CryptoKey
): Promise<string> {
  const pkcs8 = await window.crypto.subtle.exportKey('pkcs8', privateKey);
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);

  if (process.env.NODE_ENV === 'development') {
    console.debug('[Vault Crypto]', {
      operation: 'encrypt-private-key',
      algorithm: 'AES-GCM',
      ivLength: iv.byteLength,
      pkcs8Length: pkcs8.byteLength,
      ivPresent: true,
    });
  }

  const ciphertext = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    vaultKey,
    pkcs8
  );

  return `v1:${bufferToBase64(iv.buffer)}:${bufferToBase64(ciphertext)}`;
}

/**
 * Decrypt private RSA key using the user's 256-bit AES-GCM VaultKey
 */
export async function decryptPrivateKey(
  encryptedPrivateKey: string,
  vaultKey: CryptoKey
): Promise<CryptoKey> {
  const parts = encryptedPrivateKey.split(':');
  if (parts.length !== 3 || parts[0] !== 'v1') {
    throw new Error('Unsupported encrypted private key format');
  }

  const iv = base64ToBuffer(parts[1]);
  const ciphertext = base64ToBuffer(parts[2]);

  if (process.env.NODE_ENV === 'development') {
    console.debug('[Vault Crypto]', {
      operation: 'decrypt-private-key',
      algorithm: 'AES-GCM',
      ivLength: iv.byteLength,
      ciphertextLength: ciphertext.byteLength,
      ivPresent: iv.byteLength === 12,
    });
  }

  try {
    const decryptedPkcs8 = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(iv),
      },
      vaultKey,
      ciphertext
    );

    return await window.crypto.subtle.importKey(
      'pkcs8',
      decryptedPkcs8,
      {
        name: 'RSA-OAEP',
        hash: 'SHA-256',
      },
      false, // in-memory non-extractable
      ['decrypt', 'unwrapKey']
    );
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[Vault Crypto] Private key decryption failed with OperationError:', err);
    }
    throw new Error(
      'Unable to unlock your encryption keys. Please verify your master password or restore your encrypted key data.'
    );
  }
}

/**
 * Encrypt a secret payload for a recipient using hybrid RSA-OAEP + AES-GCM
 */
export async function encryptSharePayload(
  payload: object,
  recipientPublicKeyBase64: string
): Promise<string> {
  const recipientPublicKey = await importPublicKey(recipientPublicKeyBase64);

  // 1. Generate a fresh random 256-bit AES-GCM share key
  const shareKey = await window.crypto.subtle.generateKey(
    {
      name: 'AES-GCM',
      length: 256,
    },
    true,
    ['encrypt', 'decrypt']
  );

  // 2. Encrypt the secret payload with the share key
  const encoder = new TextEncoder();
  const plaintext = encoder.encode(JSON.stringify(payload));
  const iv = new Uint8Array(12);
  window.crypto.getRandomValues(iv);

  const ciphertext = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    shareKey,
    plaintext
  );

  // 3. Wrap (encrypt) the AES share key with recipient's RSA-OAEP public key
  const rawShareKey = await window.crypto.subtle.exportKey('raw', shareKey);
  const wrappedKey = await window.crypto.subtle.encrypt(
    {
      name: 'RSA-OAEP',
    },
    recipientPublicKey,
    rawShareKey
  );

  const wrappedKeyBase64 = bufferToBase64(wrappedKey);
  const ivBase64 = bufferToBase64(iv.buffer);
  const ciphertextBase64 = bufferToBase64(ciphertext);

  return `v1:${wrappedKeyBase64}:${ivBase64}:${ciphertextBase64}`;
}

/**
 * Decrypt a shared secret payload using the recipient's private RSA key
 */
export async function decryptSharePayload<T = Record<string, unknown>>(
  encryptedShareData: string,
  userPrivateKey: CryptoKey
): Promise<T> {
  if (!encryptedShareData || typeof encryptedShareData !== 'string') {
    throw new Error('Encrypted share data is missing or invalid');
  }

  const parts = encryptedShareData.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') {
    throw new Error(`Unsupported share encryption format: "${parts[0]}". Expected "v1".`);
  }

  const [, wrappedKeyBase64, ivBase64, ciphertextBase64] = parts;

  try {
    const wrappedKey = base64ToBuffer(wrappedKeyBase64);
    const iv = base64ToBuffer(ivBase64);
    const ciphertext = base64ToBuffer(ciphertextBase64);

    // 1. Unwrap (decrypt) the AES share key using recipient's private RSA key
    const rawShareKey = await window.crypto.subtle.decrypt(
      {
        name: 'RSA-OAEP',
      },
      userPrivateKey,
      wrappedKey
    );

    const shareKey = await window.crypto.subtle.importKey(
      'raw',
      rawShareKey,
      {
        name: 'AES-GCM',
        length: 256,
      },
      false,
      ['decrypt']
    );

    // 2. Decrypt the secret payload with the AES share key
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(iv),
      },
      shareKey,
      ciphertext
    );

    const decoder = new TextDecoder();
    const jsonString = decoder.decode(decryptedBuffer);

    return JSON.parse(jsonString) as T;
  } catch {
    throw new Error('Failed to decrypt shared item. The key may be invalid or corrupted.');
  }
}
