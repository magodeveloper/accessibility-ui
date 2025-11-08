/**
 * @fileoverview E2E Tests para el Sistema de Preferencias
 * @description Tests automatizados con Playwright para verificar:
 * - Preferencias por defecto (usuario no autenticado)
 * - Carga de preferencias al login
 * - Sincronización con backend
 * - Actualización de preferencias
 * - Limpieza al logout
 * - Persistencia en sessionStorage
 */

// Tipo para los stores de Zustand expuestos en window
interface ZustandStores {
  auth?: {
    getState?: () => {
      preferences?: Record<string, unknown>;
      updatePreferences?: (prefs: Record<string, unknown>) => void;
    };
  };
  preferences?: {
    getState?: () => {
      userPreferences?: Record<string, unknown>;
    };
  };
}

declare global {
  interface Window {
    __ZUSTAND_STORES__?: ZustandStores;
  }
}

import { test, expect, type Page } from '@playwright/test';

// ============================================
// CONSTANTES
// ============================================

const BASE_URL = 'http://localhost:3000';

const TEST_CREDENTIALS = {
  email: 'user@outlook.com',
  password: 'TestingG7&',
};

const DEFAULT_PREFERENCES = {
  language: 'es',
  visualTheme: 'light',
  fontSize: 14,
};

// ============================================
// HELPERS
// ============================================

/**
 * Obtener preferencias desde sessionStorage
 */
async function getSessionStoragePreferences(page: Page) {
  const sessionData = await page.evaluate(() => {
    const data = sessionStorage.getItem('accessibility-preferences');
    return data ? JSON.parse(data) : null;
  });
  return sessionData?.state?.userPreferences || null;
}

/**
 * Esperar a que aparezca un log en la consola
 */
async function _waitForConsoleLog(page: Page, expectedText: string, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timeout waiting for console log: "${expectedText}"`));
    }, timeout);

    page.on('console', msg => {
      if (msg.text().includes(expectedText)) {
        clearTimeout(timer);
        resolve(msg.text());
      }
    });
  });
}

/**
 * Hacer login
 */
async function login(page: Page) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', TEST_CREDENTIALS.email);
  await page.fill('input[type="password"]', TEST_CREDENTIALS.password);
  await page.click('button[type="submit"]');
  // Esperar a que la navegación complete (ajustar según tu app)
  await page.waitForURL(/dashboard|home/, { timeout: 10000 });
}

/**
 * Helper: Hacer logout
 */
async function logout(page: Page) {
  // Buscar el botón de logout directamente (tiene LogoutIcon y texto)
  // Primero intentar con el botón que contiene el texto
  const logoutButton = page
    .locator('button:has-text("Logout"), button:has-text("Cerrar sesión")')
    .first();

  // Si no existe, buscar por el ícono de logout
  if (!(await logoutButton.isVisible({ timeout: 2000 }).catch(() => false))) {
    // Buscar botón que contenga el ícono de logout (MUI LogoutIcon)
    await page.locator('button:has(svg[data-testid="LogoutIcon"])').first().click();
  } else {
    await logoutButton.click();
  }

  // Esperar a que se complete el logout (redirección a login)
  await page.waitForURL('**/login', { timeout: 5000 });
}

// ============================================
// TESTS
// ============================================

test.describe('Sistema de Preferencias - E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Limpiar sessionStorage antes de cada test
    await page.goto(BASE_URL);
    await page.evaluate(() => {
      sessionStorage.clear();
      localStorage.clear();
    });
  });

  // ==========================================
  // TEST 1: Preferencias por defecto
  // ==========================================
  test('debe cargar preferencias por defecto para usuario no autenticado', async ({ page }) => {
    console.log('🧪 TEST 1: Preferencias por defecto');

    // Ir a la página principal
    await page.goto(BASE_URL);

    // Esperar a que se carguen las preferencias
    await page.waitForTimeout(1000);

    // Verificar sessionStorage
    const preferences = await getSessionStoragePreferences(page);

    expect(preferences).toBeTruthy();
    expect(preferences.language).toBe(DEFAULT_PREFERENCES.language);
    expect(preferences.visualTheme).toBe(DEFAULT_PREFERENCES.visualTheme);
    expect(preferences.fontSize).toBe(DEFAULT_PREFERENCES.fontSize);

    console.log('✅ Preferencias por defecto cargadas correctamente:', preferences);

    // Verificar que el tema está aplicado en el DOM
    const themeAttr = await page.getAttribute('html', 'data-theme');
    expect(themeAttr).toBe(DEFAULT_PREFERENCES.visualTheme);

    console.log('✅ Tema aplicado en DOM:', themeAttr);

    // Verificar idioma en el DOM
    const langAttr = await page.getAttribute('html', 'lang');
    expect(langAttr).toMatch(/es|en/); // Puede ser 'es' o 'es-ES'

    console.log('✅ Idioma aplicado en DOM:', langAttr);
  });

  // ==========================================
  // TEST 2: Carga de preferencias al login
  // ==========================================
  test('debe cargar preferencias desde backend al hacer login', async ({ page }) => {
    console.log('🧪 TEST 2: Carga de preferencias al login');

    // Capturar logs de consola
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      consoleLogs.push(msg.text());
    });

    // Hacer login
    await login(page);

    // Esperar a que se sincronicen las preferencias
    await page.waitForTimeout(2000);

    // Verificar logs de sincronización
    const syncLogs = consoleLogs.filter(
      log => log.includes('[PreferencesSync]') || log.includes('Sincronizando preferencias'),
    );

    expect(syncLogs.length).toBeGreaterThan(0);
    console.log('✅ Logs de sincronización encontrados:', syncLogs.length);

    // Verificar que las preferencias se cargaron
    const preferences = await getSessionStoragePreferences(page);
    expect(preferences).toBeTruthy();

    console.log('✅ Preferencias cargadas desde backend:', preferences);

    // Verificar que no son las preferencias por defecto (si el usuario tiene preferencias personalizadas)
    // Si el usuario tiene las mismas preferencias que los defaults, este test es válido igual
    expect(preferences.language).toBeTruthy();
    expect(preferences.visualTheme).toBeTruthy();
    expect(preferences.fontSize).toBeGreaterThan(0);
  });

  // ==========================================
  // TEST 3: Sincronización authStore ↔️ preferencesStore
  // ==========================================
  test('debe mantener sincronizadas las preferencias entre stores', async ({ page }) => {
    console.log('🧪 TEST 3: Sincronización entre stores');

    // Hacer login
    await login(page);
    await page.waitForTimeout(2000);

    // Verificar que authStore y preferencesStore tienen las mismas preferencias
    const storesComparison = await page.evaluate(() => {
      // Acceder a los stores (asumiendo que están expuestos para debugging)
      const authStore = window.__ZUSTAND_STORES__?.auth?.getState?.();
      const prefsStore = window.__ZUSTAND_STORES__?.preferences?.getState?.();

      return {
        authLanguage: authStore?.preferences?.language,
        prefsLanguage: prefsStore?.userPreferences?.language,
        authTheme: authStore?.preferences?.visualTheme,
        prefsTheme: prefsStore?.userPreferences?.visualTheme,
        authFontSize: authStore?.preferences?.fontSize,
        prefsFontSize: prefsStore?.userPreferences?.fontSize,
        isSynced:
          authStore?.preferences?.language === prefsStore?.userPreferences?.language &&
          authStore?.preferences?.visualTheme === prefsStore?.userPreferences?.visualTheme &&
          authStore?.preferences?.fontSize === prefsStore?.userPreferences?.fontSize,
      };
    });

    console.log('📊 Comparación de stores:', storesComparison);

    expect(storesComparison.isSynced).toBe(true);
    console.log('✅ Stores sincronizados correctamente');
  });

  // ==========================================
  // TEST 4: Cambio de tema (si hay UI disponible)
  // ==========================================
  test.skip('debe actualizar el tema inmediatamente al cambiarlo', async ({ page }) => {
    console.log('🧪 TEST 4: Cambio de tema');

    // Hacer login
    await login(page);
    await page.waitForTimeout(1000);

    // Obtener tema actual
    const initialTheme = await page.getAttribute('html', 'data-theme');
    console.log('🎨 Tema inicial:', initialTheme);

    // Cambiar tema (ajustar selector según tu implementación)
    // Ejemplo: await page.click('[data-testid="theme-toggle"]');
    // O desde la consola:
    await page.evaluate(() => {
      const authStore = window.__ZUSTAND_STORES__?.auth?.getState?.();
      const currentPrefs = authStore?.preferences;
      if (currentPrefs && authStore?.updatePreferences) {
        authStore.updatePreferences({
          ...currentPrefs,
          visualTheme: currentPrefs.visualTheme === 'light' ? 'dark' : 'light',
        });
      }
    });

    // Esperar a que el tema se actualice
    await page.waitForTimeout(1000);

    // Verificar que el tema cambió
    const newTheme = await page.getAttribute('html', 'data-theme');
    console.log('🎨 Nuevo tema:', newTheme);

    expect(newTheme).not.toBe(initialTheme);
    console.log('✅ Tema actualizado correctamente');
  });

  // ==========================================
  // TEST 5: Limpieza al logout
  // ==========================================
  test('debe limpiar preferencias al hacer logout', async ({ page }) => {
    console.log('🧪 TEST 5: Limpieza al logout');

    // Hacer login
    await login(page);
    await page.waitForTimeout(1000);

    // Verificar que hay preferencias del usuario
    const prefsBeforeLogout = await getSessionStoragePreferences(page);
    expect(prefsBeforeLogout).toBeTruthy();
    console.log('📦 Preferencias antes de logout:', prefsBeforeLogout);

    // Capturar logs de consola
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      consoleLogs.push(msg.text());
    });

    // Hacer logout
    await logout(page);
    await page.waitForTimeout(1000);

    // Verificar logs de limpieza
    const cleanupLogs = consoleLogs.filter(
      log => log.includes('Limpiando preferencias') || log.includes('🧹'),
    );

    expect(cleanupLogs.length).toBeGreaterThan(0);
    console.log('✅ Logs de limpieza encontrados:', cleanupLogs.length);

    // Verificar que las preferencias volvieron a defaults
    const prefsAfterLogout = await getSessionStoragePreferences(page);
    expect(prefsAfterLogout).toBeTruthy();
    expect(prefsAfterLogout.language).toBe(DEFAULT_PREFERENCES.language);
    expect(prefsAfterLogout.visualTheme).toBe(DEFAULT_PREFERENCES.visualTheme);

    console.log('✅ Preferencias limpiadas y restauradas a defaults:', prefsAfterLogout);
  });

  // ==========================================
  // TEST 6: Persistencia en sessionStorage
  // ==========================================
  test('debe mantener preferencias al recargar la página', async ({ page }) => {
    console.log('🧪 TEST 6: Persistencia en sessionStorage');

    // Hacer login
    await login(page);
    await page.waitForTimeout(1000);

    // Obtener preferencias iniciales
    const initialPrefs = await getSessionStoragePreferences(page);
    expect(initialPrefs).toBeTruthy();
    console.log('📦 Preferencias iniciales:', initialPrefs);

    // Recargar la página
    await page.reload();
    await page.waitForTimeout(1000);

    // Verificar que las preferencias persisten
    const prefsAfterReload = await getSessionStoragePreferences(page);
    expect(prefsAfterReload).toBeTruthy();
    expect(prefsAfterReload.language).toBe(initialPrefs.language);
    expect(prefsAfterReload.visualTheme).toBe(initialPrefs.visualTheme);
    expect(prefsAfterReload.fontSize).toBe(initialPrefs.fontSize);

    console.log('✅ Preferencias persistieron después de reload:', prefsAfterReload);
  });

  // ==========================================
  // TEST 7: Limpieza al cerrar navegador
  // ==========================================
  test('sessionStorage debe usar sesión temporal (no localStorage)', async ({ page }) => {
    console.log('🧪 TEST 7: Verificar uso de sessionStorage');

    await page.goto(BASE_URL);
    await page.waitForTimeout(1000);

    // Verificar que se usa sessionStorage, no localStorage
    const storageCheck = await page.evaluate(() => {
      const sessionData = sessionStorage.getItem('accessibility-preferences');
      const localData = localStorage.getItem('accessibility-preferences');

      return {
        hasSessionStorage: !!sessionData,
        hasLocalStorage: !!localData,
      };
    });

    expect(storageCheck.hasSessionStorage).toBe(true);
    expect(storageCheck.hasLocalStorage).toBe(false);

    console.log('✅ Usando sessionStorage correctamente (no localStorage)');
  });

  // ==========================================
  // TEST 8: Flujo completo
  // ==========================================
  test('flujo completo: default → login → cambio → logout', async ({ page }) => {
    console.log('🧪 TEST 8: Flujo completo');

    // PASO 1: Preferencias por defecto
    await page.goto(BASE_URL);
    await page.waitForTimeout(1000);
    const defaultPrefs = await getSessionStoragePreferences(page);
    expect(defaultPrefs.language).toBe('es');
    console.log('✅ PASO 1: Defaults cargados');

    // PASO 2: Login
    await login(page);
    await page.waitForTimeout(2000);
    const loginPrefs = await getSessionStoragePreferences(page);
    expect(loginPrefs).toBeTruthy();
    console.log('✅ PASO 2: Preferencias cargadas desde backend');

    // PASO 3: Logout
    await logout(page);
    await page.waitForTimeout(1000);
    const logoutPrefs = await getSessionStoragePreferences(page);
    expect(logoutPrefs.language).toBe('es');
    console.log('✅ PASO 3: Preferencias restauradas a defaults');

    console.log('🎉 FLUJO COMPLETO EXITOSO');
  });
});
