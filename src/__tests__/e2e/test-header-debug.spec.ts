/**
 * Script de diagnóstico para verificar el Header refactorizado
 * Ejecutar con: npx playwright test test-header-debug.spec.ts --headed
 */

import { test } from '@playwright/test';

test.describe('Diagnóstico Header Refactorizado', () => {
  test('Verificar carga de la página y Header', async ({ page }) => {
    // Capturar todos los errores de consola
    const consoleErrors: string[] = [];
    const networkErrors: string[] = [];

    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(`CONSOLE ERROR: ${msg.text()}`);
        console.log('🔴 Console Error:', msg.text());
      }
    });

    page.on('pageerror', error => {
      consoleErrors.push(`PAGE ERROR: ${error.message}`);
      console.log('🔴 Page Error:', error.message);
      console.log('Stack:', error.stack);
    });

    page.on('requestfailed', request => {
      networkErrors.push(`NETWORK ERROR: ${request.url()} - ${request.failure()?.errorText}`);
      console.log('🔴 Network Error:', request.url(), request.failure()?.errorText);
    });

    console.log('\n🔍 Iniciando diagnóstico del Header refactorizado...\n');

    // Navegar a la página principal
    console.log('📍 Navegando a http://localhost:3000/');
    await page.goto('http://localhost:3000/', {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });

    // Esperar un poco para que React se monte
    await page.waitForTimeout(2000);

    // Tomar screenshot del estado actual
    await page.screenshot({
      path: 'test-results/header-debug-full-page.png',
      fullPage: true,
    });
    console.log('📸 Screenshot guardado: test-results/header-debug-full-page.png');

    // Verificar si hay ErrorBoundary visible
    const errorBoundary = await page.locator('[data-testid="error-fallback"]').count();
    if (errorBoundary > 0) {
      console.log('⚠️  ErrorBoundary VISIBLE - La aplicación tiene un error');
      const errorText = await page.locator('[data-testid="error-fallback"]').textContent();
      console.log('   Mensaje:', errorText);

      await page.screenshot({
        path: 'test-results/header-debug-error-boundary.png',
      });
    } else {
      console.log('✅ No hay ErrorBoundary visible');
    }

    // Verificar si el Header está en el DOM
    const header = await page.locator('header').count();
    console.log(`${header > 0 ? '✅' : '❌'} Header en DOM: ${header} elemento(s)`);

    if (header > 0) {
      // Tomar screenshot solo del header
      await page.locator('header').first().screenshot({
        path: 'test-results/header-debug-header-only.png',
      });
      console.log('📸 Screenshot del Header guardado');

      // Verificar componentes del Header
      const logo = await page
        .locator('header img[alt*="logo"], header [aria-label*="logo"]')
        .count();
      console.log(`${logo > 0 ? '✅' : '❌'} Logo: ${logo} elemento(s)`);

      const menuButtons = await page
        .locator('header button[aria-label], header [role="button"]')
        .count();
      console.log(`${menuButtons > 0 ? '✅' : '❌'} Botones de menú: ${menuButtons} elemento(s)`);

      const languageSelector = await page
        .locator('header [aria-label*="idioma"], header [aria-label*="language"]')
        .count();
      console.log(
        `${languageSelector > 0 ? '✅' : '⚠️ '} Selector de idioma: ${languageSelector} elemento(s)`,
      );
    }

    // Verificar contenido de la página
    const rootElement = await page.locator('#root').count();
    console.log(`${rootElement > 0 ? '✅' : '❌'} Elemento #root: ${rootElement}`);

    if (rootElement > 0) {
      const rootContent = await page.locator('#root').textContent();
      console.log('   Contenido del root (primeros 200 caracteres):');
      console.log('  ', rootContent?.slice(0, 200) || '(vacío)');
    }

    // Imprimir resumen de errores
    console.log('\n📊 RESUMEN DE ERRORES:');
    console.log(`   Errores de consola: ${consoleErrors.length}`);
    console.log(`   Errores de red: ${networkErrors.length}`);

    if (consoleErrors.length > 0) {
      console.log('\n🔴 ERRORES DE CONSOLA:');
      consoleErrors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }

    if (networkErrors.length > 0) {
      console.log('\n🔴 ERRORES DE RED:');
      networkErrors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }

    // Obtener HTML del body para análisis
    const bodyHTML = await page.locator('body').innerHTML();
    console.log('\n📄 HTML del body (primeros 500 caracteres):');
    console.log(bodyHTML.slice(0, 500));

    console.log('\n✅ Diagnóstico completado');
    console.log('📁 Revisa las screenshots en: test-results/');

    // No forzar que pase el test, solo queremos el diagnóstico
    // expect(consoleErrors.length).toBe(0);
  });
});
