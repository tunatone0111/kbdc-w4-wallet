import scrypt from 'scrypt-js';
import { sha256 } from '@noble/hashes/sha256';
import { SCRYPT_PARAMS } from '@/constants';

function bytesToHex(bytes: Uint8Array | ArrayBuffer): string {
  const array = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes;
  return Array.from(array)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
  }
  return bytes;
}

export async function encryptPrivateKey(
  privateKey: string,
  password: string
): Promise<{ encrypted: string; salt: string; iv: string }> {
  const passwordBytes = new TextEncoder().encode(password);
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(16));

  const key = await scrypt.scrypt(
    passwordBytes,
    salt,
    SCRYPT_PARAMS.N,
    SCRYPT_PARAMS.r,
    SCRYPT_PARAMS.p,
    SCRYPT_PARAMS.keyLength
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key as any,
    { name: 'AES-GCM' },
    false,
    ['encrypt']
  );

  const privateKeyBytes = new TextEncoder().encode(privateKey);
  const encryptedBytes = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    privateKeyBytes
  );

  return {
    encrypted: bytesToHex(encryptedBytes),
    salt: bytesToHex(salt),
    iv: bytesToHex(iv),
  };
}

export async function decryptPrivateKey(
  encrypted: string,
  password: string,
  salt: string,
  iv: string
): Promise<string> {
  const passwordBytes = new TextEncoder().encode(password);
  const saltBytes = hexToBytes(salt);
  const ivBytes = hexToBytes(iv);

  const key = await scrypt.scrypt(
    passwordBytes,
    saltBytes,
    SCRYPT_PARAMS.N,
    SCRYPT_PARAMS.r,
    SCRYPT_PARAMS.p,
    SCRYPT_PARAMS.keyLength
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    key as any,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );

  const encryptedBytes = hexToBytes(encrypted);

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const decryptedBytes = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes as any },
      cryptoKey,
      encryptedBytes as any
    );

    return new TextDecoder().decode(decryptedBytes);
  } catch (error) {
    throw new Error('Incorrect password or corrupted data');
  }
}

export function generateRandomBytes(length: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(length));
}

export function hashPassword(password: string): string {
  const bytes = new TextEncoder().encode(password);
  const hash = sha256(bytes);
  return bytesToHex(hash);
}
