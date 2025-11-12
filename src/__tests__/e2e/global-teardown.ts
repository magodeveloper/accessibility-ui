/**
 * Global Teardown for Playwright Tests
 *
 * Este archivo se ejecuta UNA VEZ después de todos los tests.
 * Se usa para limpiar el entorno de pruebas.
 */

async function globalTeardown() {
  console.log('🧹 Global Teardown: Iniciando limpieza de tests E2E...');

  // Aquí puedes agregar limpieza global como:
  // - Cerrar conexiones a bases de datos
  // - Limpiar archivos temporales
  // - Detener servicios iniciados en el setup

  // Por ahora, solo registramos que el teardown está completo
  console.log('✅ Global Teardown: Limpieza completada exitosamente');
}

export default globalTeardown;
