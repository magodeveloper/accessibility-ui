/**
 * Global Setup for Playwright Tests
 *
 * Este archivo se ejecuta UNA VEZ antes de todos los tests.
 * Se usa para preparar el entorno de pruebas.
 */

async function globalSetup() {
  console.log('🔧 Global Setup: Iniciando configuración de tests E2E...');

  // Aquí puedes agregar configuración global como:
  // - Inicializar bases de datos de prueba
  // - Configurar variables de entorno
  // - Iniciar servicios necesarios

  // Por ahora, solo registramos que el setup está completo
  console.log('✅ Global Setup: Configuración completada exitosamente');

  // Si necesitas pasar datos al teardown, puedes devolver un objeto
  // Este objeto se pasará automáticamente al global-teardown.ts
  return {};
}

export default globalSetup;
