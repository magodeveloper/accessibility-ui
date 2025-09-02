// === UTILIDADES DE CRIPTOGRAFÍA PARA FRONTEND ===

/**
 * Implementación básica de encriptación para el frontend
 * NOTA: Para máxima seguridad, usar httpOnly cookies con backend
 */

// Función simple para codificar/decodificar (mejor que texto plano)
export function encryptData(data: string, key: string): string {
  try {
    // Base64 encoding con rotación simple (NO es criptografía real)
    // Para producción, considerar Web Crypto API o biblioteca externa
    const encoded = btoa(unescape(encodeURIComponent(data)));
    const keyHash = simpleHash(key);

    // XOR simple con clave
    let encrypted = '';
    for (let i = 0; i < encoded.length; i++) {
      const charCode = encoded.charCodeAt(i) ^ keyHash.charCodeAt(i % keyHash.length);
      encrypted += String.fromCharCode(charCode);
    }

    return btoa(encrypted);
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt data');
  }
}

export function decryptData(encryptedData: string, key: string): string {
  try {
    const encrypted = atob(encryptedData);
    const keyHash = simpleHash(key);

    // Deshacer XOR
    let decrypted = '';
    for (let i = 0; i < encrypted.length; i++) {
      const charCode = encrypted.charCodeAt(i) ^ keyHash.charCodeAt(i % keyHash.length);
      decrypted += String.fromCharCode(charCode);
    }

    return decodeURIComponent(escape(atob(decrypted)));
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt data');
  }
}

// Hash simple para la clave
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convertir a 32bit
  }
  return Math.abs(hash).toString(36);
}

// Generar clave aleatoria
export function generateRandomKey(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Verificar si Web Crypto API está disponible
export function isWebCryptoAvailable(): boolean {
  return typeof crypto !== 'undefined' && typeof crypto.subtle !== 'undefined';
}

// Implementación más segura usando Web Crypto API (si está disponible)
export async function encryptDataSecure(data: string, password: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    return encryptData(data, password);
  }

  try {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const passwordBuffer = encoder.encode(password);

    // Derivar clave
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveKey'],
    );

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt'],
    );

    // Encriptar
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, dataBuffer);

    // Combinar salt + iv + datos encriptados
    const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(encrypted), salt.length + iv.length);

    return btoa(String.fromCharCode(...combined));
  } catch (error) {
    console.error('Secure encryption error:', error);
    // Fallback a encriptación simple
    return encryptData(data, password);
  }
}

export async function decryptDataSecure(encryptedData: string, password: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    return decryptData(encryptedData, password);
  }

  try {
    const combined = new Uint8Array(
      atob(encryptedData)
        .split('')
        .map(char => char.charCodeAt(0)),
    );

    const salt = combined.slice(0, 16);
    const iv = combined.slice(16, 28);
    const encrypted = combined.slice(28);

    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    // Derivar clave
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveKey'],
    );

    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt'],
    );

    // Desencriptar
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, encrypted);

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    console.error('Secure decryption error:', error);
    // Fallback a desencriptación simple
    return decryptData(encryptedData, password);
  }
}
