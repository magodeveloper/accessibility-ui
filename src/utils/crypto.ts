/**
 * @fileoverview Utilidades de criptografía para el frontend
 * @module utils/crypto
 * @description
 * Módulo que proporciona funciones de encriptación y desencriptación para
 * proteger datos sensibles en el lado del cliente. Incluye dos niveles de
 * seguridad: básico (XOR + Base64) y avanzado (Web Crypto API con AES-GCM).
 *
 * ## 🔐 Características Principales
 *
 * ### Niveles de Encriptación
 * - **Básico**: XOR con hash de clave + Base64 encoding
 * - **Seguro**: AES-GCM-256 con PBKDF2 key derivation (100,000 iteraciones)
 *
 * ### Funcionalidades
 * - Encriptación/Desencriptación básica con fallback automático
 * - Encriptación/Desencriptación segura usando Web Crypto API
 * - Generación de claves aleatorias criptográficamente seguras
 * - Detección de disponibilidad de Web Crypto API
 * - Manejo robusto de errores sin console.log
 *
 * ## 🛡️ Seguridad
 *
 * ### Encriptación Básica (encryptData/decryptData)
 * - **Algoritmo**: XOR con hash simple de la clave
 * - **Encoding**: Base64 para transporte seguro
 * - **Uso**: Ofuscación ligera, NO para datos críticos
 * - **Ventaja**: Compatible con todos los navegadores, síncrono
 *
 * ### Encriptación Segura (encryptDataSecure/decryptDataSecure)
 * - **Algoritmo**: AES-GCM-256 (Galois/Counter Mode)
 * - **Key Derivation**: PBKDF2 con SHA-256, 100,000 iteraciones
 * - **Salt**: 16 bytes aleatorios por operación
 * - **IV**: 12 bytes aleatorios por operación
 * - **Uso**: Datos sensibles (tokens, contraseñas, PII)
 * - **Ventaja**: Estándar de la industria, resistente a ataques
 *
 * ## 📋 Casos de Uso
 *
 * ### Cuándo usar Encriptación Básica
 * - Ofuscación de datos no críticos en localStorage
 * - Compatibilidad con navegadores antiguos
 * - Operaciones síncronas requeridas
 * - Rendimiento prioritario sobre seguridad máxima
 *
 * ### Cuándo usar Encriptación Segura
 * - Almacenamiento de tokens de autenticación
 * - Protección de datos personales (PII)
 * - Cumplimiento de estándares de seguridad
 * - Datos financieros o médicos
 *
 * ## ⚠️ Consideraciones de Seguridad
 *
 * ### Limitaciones del Frontend
 * - Las claves almacenadas en JavaScript son accesibles vía DevTools
 * - No protege contra ataques XSS si el código es comprometido
 * - **Recomendación**: Para máxima seguridad, usar httpOnly cookies
 *   con encriptación en backend
 *
 * ### Mejores Prácticas
 * 1. Usar `encryptDataSecure` para datos sensibles
 * 2. Rotar claves regularmente
 * 3. No almacenar claves en código fuente (usar variables de entorno)
 * 4. Implementar expiración de datos encriptados
 * 5. Validar datos después de desencriptar
 *
 * ## 🔧 Configuración
 *
 * ### Constantes de Seguridad
 * - `PBKDF2_ITERATIONS`: 100,000 (OWASP recommendation 2023)
 * - `SALT_LENGTH`: 16 bytes (128 bits)
 * - `IV_LENGTH`: 12 bytes (96 bits, óptimo para AES-GCM)
 * - `AES_KEY_LENGTH`: 256 bits
 *
 * ## 📊 Compatibilidad
 *
 * ### Web Crypto API
 * - Chrome 37+, Firefox 34+, Safari 11+, Edge 79+
 * - Disponible en contextos seguros (HTTPS, localhost)
 * - Fallback automático a encriptación básica
 *
 * ## 📚 Ejemplos de Uso
 *
 * @example
 * // Encriptación básica (síncrona)
 * const encrypted = encryptData('mi-dato-sensible', 'mi-clave-secreta');
 * const decrypted = decryptData(encrypted, 'mi-clave-secreta');
 *
 * @example
 * // Encriptación segura (asíncrona)
 * const encrypted = await encryptDataSecure('token-jwt', 'password-seguro');
 * const decrypted = await decryptDataSecure(encrypted, 'password-seguro');
 *
 * @example
 * // Generar clave aleatoria
 * const randomKey = generateRandomKey();
 * // Output: "a3f5c8d2e7b9f4c1a8d6e2b5f9c7a4d1..."
 *
 * @example
 * // Verificar disponibilidad de Web Crypto
 * if (isWebCryptoAvailable()) {
 *   // Usar encriptación segura
 *   const encrypted = await encryptDataSecure(data, key);
 * } else {
 *   // Usar encriptación básica
 *   const encrypted = encryptData(data, key);
 * }
 *
 * ## 🔍 Referencias
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API|Web Crypto API}
 * @see {@link https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html|OWASP Password Storage}
 * @see {@link https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-38D.pdf|NIST AES-GCM}
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 * @since 1.0.0
 * @lastModified 2025-11-11
 */

// ==================== CONSTANTES DE CONFIGURACIÓN ====================

/**
 * Número de iteraciones para PBKDF2 key derivation.
 * Basado en recomendaciones OWASP 2023 para resistencia a ataques de fuerza bruta.
 */
const PBKDF2_ITERATIONS = 100000;

/**
 * Longitud del salt en bytes (128 bits).
 * Usado para prevenir rainbow table attacks.
 */
const SALT_LENGTH = 16;

/**
 * Longitud del Initialization Vector en bytes (96 bits).
 * Óptimo para AES-GCM según especificación NIST.
 */
const IV_LENGTH = 12;

/**
 * Longitud de la clave AES en bits.
 */
const AES_KEY_LENGTH = 256;

/**
 * Longitud de la clave aleatoria generada en bytes.
 */
const RANDOM_KEY_LENGTH = 32;

// ==================== ENCRIPTACIÓN BÁSICA ====================

/**
 * Encripta datos usando XOR con hash de clave y Base64 encoding.
 *
 * @description
 * Función síncrona de encriptación básica que proporciona ofuscación ligera.
 * **NO es criptografía real**, solo dificulta la lectura directa de datos.
 * Para datos sensibles, usar `encryptDataSecure` en su lugar.
 *
 * ### Algoritmo
 * 1. Codifica el dato con URI encoding y Base64
 * 2. Genera un hash simple de la clave
 * 3. Aplica XOR entre dato codificado y hash
 * 4. Codifica el resultado en Base64
 *
 * @param {string} data - Dato a encriptar (texto plano)
 * @param {string} key - Clave de encriptación (se recomienda al menos 16 caracteres)
 * @returns {string} Dato encriptado en formato Base64
 * @throws {Error} Si la encriptación falla (ej: caracteres inválidos para Base64)
 *
 * @example
 * const encrypted = encryptData('usuario@example.com', 'mi-clave-secreta');
 * console.log(encrypted); // "YWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXo="
 *
 * @see {@link decryptData} Para desencriptar
 * @see {@link encryptDataSecure} Para encriptación segura
 */
export function encryptData(data: string, key: string): string {
  try {
    // Base64 encoding con URI encoding para manejar caracteres especiales
    const encoded = btoa(encodeURIComponent(data));
    const keyHash = simpleHash(key);

    // XOR simple con clave hasheada
    // Nota: Usamos charCodeAt/fromCharCode en vez de codePointAt/fromCodePoint
    // para mantener compatibilidad con datos ya encriptados en producción
    let encrypted = '';
    for (let i = 0; i < encoded.length; i++) {
      const charCode = encoded.charCodeAt(i) ^ keyHash.charCodeAt(i % keyHash.length);
      encrypted += String.fromCharCode(charCode);
    }

    return btoa(encrypted);
  } catch (error) {
    throw new Error(
      `Failed to encrypt data: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

/**
 * Desencripta datos encriptados con `encryptData`.
 *
 * @description
 * Función síncrona que revierte el proceso de encriptación básica.
 * Requiere usar la misma clave que se usó para encriptar.
 *
 * ### Algoritmo
 * 1. Decodifica el Base64 externo
 * 2. Genera el mismo hash de la clave
 * 3. Aplica XOR para revertir la encriptación
 * 4. Decodifica Base64 y URI encoding
 *
 * @param {string} encryptedData - Dato encriptado (en formato Base64)
 * @param {string} key - Clave de desencriptación (debe ser la misma usada para encriptar)
 * @returns {string} Dato desencriptado (texto plano original)
 * @throws {Error} Si la desencriptación falla (ej: clave incorrecta, datos corruptos)
 *
 * @example
 * const encrypted = encryptData('dato-secreto', 'clave-123');
 * const decrypted = decryptData(encrypted, 'clave-123');
 * console.log(decrypted); // "dato-secreto"
 *
 * @see {@link encryptData} Para encriptar
 */
export function decryptData(encryptedData: string, key: string): string {
  try {
    const encrypted = atob(encryptedData);
    const keyHash = simpleHash(key);

    // Deshacer XOR con la misma clave hasheada
    // Nota: Usamos charCodeAt/fromCharCode para mantener compatibilidad
    let decrypted = '';
    for (let i = 0; i < encrypted.length; i++) {
      const charCode = encrypted.charCodeAt(i) ^ keyHash.charCodeAt(i % keyHash.length);
      decrypted += String.fromCharCode(charCode);
    }

    return decodeURIComponent(atob(decrypted));
  } catch (error) {
    throw new Error(
      `Failed to decrypt data: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  }
}

// ==================== FUNCIONES AUXILIARES ====================

/**
 * Genera un hash simple de un string para usar como clave de encriptación.
 *
 * @description
 * Función auxiliar que convierte un string en un hash usando un algoritmo simple.
 * **NO es un hash criptográfico seguro**, solo para ofuscación básica.
 *
 * ### Algoritmo
 * - Bit shifting y operaciones aritméticas
 * - Conversión a base 36 para reducir longitud
 * - Resultado consistente para el mismo input
 *
 * @private
 * @param {string} str - String a hashear
 * @returns {string} Hash del string en base 36
 *
 * @example
 * const hash1 = simpleHash('mi-clave');
 * const hash2 = simpleHash('mi-clave');
 * console.log(hash1 === hash2); // true
 */
function simpleHash(str: string): string {
  let hash = 0;
  // Nota: Usamos charCodeAt para mantener compatibilidad con hash existente
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convertir a entero de 32 bits
  }
  return Math.abs(hash).toString(36);
}

/**
 * Genera una clave aleatoria criptográficamente segura.
 *
 * @description
 * Utiliza `crypto.getRandomValues()` para generar bytes aleatorios
 * de alta calidad entrópica. El resultado es una string hexadecimal.
 *
 * ### Características
 * - Longitud: 64 caracteres hexadecimales (32 bytes = 256 bits)
 * - Entropía: Generada por CSPRNG del sistema operativo
 * - Formato: Hexadecimal lowercase (0-9, a-f)
 *
 * @returns {string} Clave aleatoria en formato hexadecimal (64 caracteres)
 * @throws {Error} Si crypto.getRandomValues() no está disponible
 *
 * @example
 * const key = generateRandomKey();
 * console.log(key);
 * // "a3f5c8d2e7b9f4c1a8d6e2b5f9c7a4d1b6e3f7c2d8a5b9f4e1c7a3d6b2e5f8c1"
 *
 * @see {@link isWebCryptoAvailable} Para verificar disponibilidad
 */
export function generateRandomKey(): string {
  const array = new Uint8Array(RANDOM_KEY_LENGTH);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Verifica si la Web Crypto API está disponible en el navegador actual.
 *
 * @description
 * Comprueba la disponibilidad de `crypto.subtle`, necesario para
 * encriptación segura con AES-GCM. La API solo está disponible en
 * contextos seguros (HTTPS o localhost).
 *
 * ### Requisitos
 * - Navegador moderno (Chrome 37+, Firefox 34+, Safari 11+, Edge 79+)
 * - Contexto seguro: HTTPS, localhost, o file://
 *
 * @returns {boolean} `true` si Web Crypto API está disponible, `false` en caso contrario
 *
 * @example
 * if (isWebCryptoAvailable()) {
 *   console.log('✅ Encriptación segura disponible');
 *   const encrypted = await encryptDataSecure(data, key);
 * } else {
 *   console.log('⚠️ Usando encriptación básica (fallback)');
 *   const encrypted = encryptData(data, key);
 * }
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API|Web Crypto API Documentation}
 */
export function isWebCryptoAvailable(): boolean {
  // Nota: typeof check necesario para compatibilidad cross-browser y SSR
  return typeof crypto !== 'undefined' && typeof crypto.subtle !== 'undefined';
}

// ==================== ENCRIPTACIÓN SEGURA (WEB CRYPTO API) ====================

/**
 * Encripta datos usando AES-GCM-256 con PBKDF2 key derivation (Web Crypto API).
 *
 * @description
 * Función asíncrona que proporciona encriptación de grado industrial usando
 * estándares NIST. Automáticamente hace fallback a `encryptData` si Web Crypto
 * no está disponible.
 *
 * ### Algoritmo Detallado
 * 1. **Verificación**: Comprueba disponibilidad de Web Crypto API
 * 2. **Derivación de Clave**:
 *    - Algoritmo: PBKDF2 con SHA-256
 *    - Iteraciones: 100,000 (OWASP 2023)
 *    - Salt: 16 bytes aleatorios
 * 3. **Encriptación**:
 *    - Algoritmo: AES-GCM-256
 *    - IV: 12 bytes aleatorios
 *    - Tag de autenticación: 128 bits
 * 4. **Formato de Salida**: Base64(salt + iv + ciphertext + tag)
 *
 * ### Seguridad
 * - **Confidencialidad**: AES-256 (resistente a ataques cuánticos conocidos)
 * - **Integridad**: GCM mode proporciona autenticación integrada
 * - **Aleatoriedad**: Salt e IV únicos por operación (previene replay attacks)
 * - **Key Stretching**: PBKDF2 dificulta ataques de fuerza bruta
 *
 * @async
 * @param {string} data - Dato a encriptar (texto plano)
 * @param {string} password - Contraseña para derivar la clave de encriptación
 * @returns {Promise<string>} Dato encriptado en formato Base64
 *
 * @example
 * // Encriptar token JWT
 * const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
 * const password = import.meta.env.VITE_ENCRYPTION_KEY;
 * const encrypted = await encryptDataSecure(token, password);
 * localStorage.setItem('auth_token', encrypted);
 *
 * @see {@link decryptDataSecure} Para desencriptar
 * @see {@link encryptData} Fallback usado si Web Crypto no disponible
 */
export async function encryptDataSecure(data: string, password: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    // Fallback automático a encriptación básica
    return encryptData(data, password);
  }

  try {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const passwordBuffer = encoder.encode(password);

    // Derivar clave desde password usando PBKDF2
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveKey'],
    );

    const salt = crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: AES_KEY_LENGTH },
      false,
      ['encrypt'],
    );

    // Encriptar datos con AES-GCM
    const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, dataBuffer);

    // Combinar salt + iv + datos encriptados en un solo array
    const combined = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
    combined.set(salt, 0);
    combined.set(iv, salt.length);
    combined.set(new Uint8Array(encrypted), salt.length + iv.length);

    // Codificar en Base64 para almacenamiento/transporte
    // Nota: fromCharCode necesario para convertir Uint8Array a string para btoa()
    return btoa(String.fromCharCode(...combined));
  } catch (error) {
    // En caso de error, intentar fallback a encriptación básica
    if (import.meta.env.DEV) {
      console.warn('Secure encryption failed, using basic encryption as fallback:', error);
    }
    return encryptData(data, password);
  }
}

/**
 * Desencripta datos encriptados con `encryptDataSecure`.
 *
 * @description
 * Función asíncrona que revierte el proceso de encriptación segura.
 * Extrae salt e IV del dato encriptado y reconstruye la misma clave
 * de encriptación usando PBKDF2. Automáticamente hace fallback a
 * `decryptData` si Web Crypto no está disponible.
 *
 * ### Proceso de Desencriptación
 * 1. **Verificación**: Comprueba disponibilidad de Web Crypto API
 * 2. **Extracción**: Separa salt (16 bytes), IV (12 bytes) y ciphertext
 * 3. **Derivación de Clave**: Regenera la misma clave usando PBKDF2
 * 4. **Desencriptación**: Aplica AES-GCM para recuperar texto plano
 * 5. **Verificación de Integridad**: GCM valida el authentication tag
 *
 * ### Manejo de Errores
 * - Clave incorrecta → GCM authentication falla → Throw error
 * - Datos corruptos → Parsing falla → Throw error
 * - Web Crypto no disponible → Fallback automático a decryptData
 *
 * @async
 * @param {string} encryptedData - Dato encriptado (formato Base64)
 * @param {string} password - Contraseña usada para encriptar (debe ser la misma)
 * @returns {Promise<string>} Dato desencriptado (texto plano original)
 * @throws {Error} Si la desencriptación falla (clave incorrecta, datos corruptos)
 *
 * @example
 * // Desencriptar token JWT
 * const encrypted = localStorage.getItem('auth_token');
 * const password = import.meta.env.VITE_ENCRYPTION_KEY;
 * try {
 *   const decrypted = await decryptDataSecure(encrypted, password);
 *   console.log('Token válido:', decrypted);
 * } catch (error) {
 *   console.error('Token inválido o corrupto');
 * }
 *
 * @see {@link encryptDataSecure} Para encriptar
 * @see {@link decryptData} Fallback usado si Web Crypto no disponible
 */
export async function decryptDataSecure(encryptedData: string, password: string): Promise<string> {
  if (!isWebCryptoAvailable()) {
    // Fallback automático a desencriptación básica
    return decryptData(encryptedData, password);
  }

  try {
    // Decodificar Base64 y convertir a Uint8Array
    // Nota: charCodeAt necesario para convertir string de atob() a bytes
    const combined = new Uint8Array(
      atob(encryptedData)
        .split('')
        .map(char => char.charCodeAt(0)),
    );

    // Extraer componentes: salt (16 bytes) + IV (12 bytes) + ciphertext
    const salt = combined.slice(0, SALT_LENGTH);
    const iv = combined.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
    const encrypted = combined.slice(SALT_LENGTH + IV_LENGTH);

    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    // Derivar la misma clave usando el salt extraído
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
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: AES_KEY_LENGTH },
      false,
      ['decrypt'],
    );

    // Desencriptar datos con AES-GCM
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, encrypted);

    const decoder = new TextDecoder();
    return decoder.decode(decrypted);
  } catch (error) {
    // En caso de error, intentar fallback a desencriptación básica
    if (import.meta.env.DEV) {
      console.warn('Secure decryption failed, trying basic decryption as fallback:', error);
    }
    return decryptData(encryptedData, password);
  }
}
