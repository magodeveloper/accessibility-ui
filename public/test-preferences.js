/**
 * @fileoverview Script de prueba manual para el sistema de preferencias
 * @description Abre la consola del navegador (F12) y ejecuta estos comandos paso a paso
 */

// ============================================
// 🧪 PRUEBA 1: USUARIO NO AUTENTICADO
// ============================================

console.log('🧪 === PRUEBA 1: USUARIO NO AUTENTICADO ===');

// Verificar que sessionStorage tiene las preferencias por defecto
const sessionData = JSON.parse(sessionStorage.getItem('accessibility-preferences') || '{}');
console.log('📦 SessionStorage actual:', sessionData);

// Verificar que preferencesStore tiene valores por defecto
const preferencesStore = window.__ZUSTAND_STORES__?.preferences?.getState?.();
console.log('🗄️ PreferencesStore state:', preferencesStore?.userPreferences);

// Verificar que el tema está aplicado
const themeAttr = document.documentElement.getAttribute('data-theme');
console.log('🎨 Tema aplicado en DOM:', themeAttr);

// Verificar que i18n tiene el idioma correcto
console.log('🌍 Idioma activo:', window.i18n?.language || 'no disponible');

console.log('✅ PRUEBA 1 COMPLETADA');

// ============================================
// 🧪 PRUEBA 2: HACER LOGIN
// ============================================

console.log('\n🧪 === PRUEBA 2: HACER LOGIN ===');
console.log('👉 Instrucciones:');
console.log('1. Navega a la página de login');
console.log('2. Ingresa credenciales: user@outlook.com / TestingG7&');
console.log('3. Haz clic en "Iniciar Sesión"');
console.log('4. Observa la consola para ver los logs de sincronización');
console.log('\n📋 Logs esperados:');
console.log('  🔧 Cargando preferencias desde sesión (login)');
console.log('  🔄 [PreferencesSync] Sincronizando preferencias desde authStore');
console.log('  ✅ Preferencias de usuario autenticado cargadas');
console.log('  ✅ [PreferencesSync] Preferencias sincronizadas correctamente');

// ============================================
// 🧪 PRUEBA 3: VERIFICAR SINCRONIZACIÓN POST-LOGIN
// ============================================

console.log('\n🧪 === PRUEBA 3: VERIFICAR SINCRONIZACIÓN POST-LOGIN ===');
console.log('👉 Ejecuta esto DESPUÉS de hacer login:\n');

console.log(`
// Verificar authStore
const authStore = window.__ZUSTAND_STORES__?.auth?.getState?.();
console.log('🔐 AuthStore preferences:', authStore?.preferences);

// Verificar preferencesStore
const prefsStore = window.__ZUSTAND_STORES__?.preferences?.getState?.();
console.log('🗄️ PreferencesStore:', prefsStore?.userPreferences);

// Verificar que están sincronizadas
const isSynced = 
  authStore?.preferences?.language === prefsStore?.userPreferences?.language &&
  authStore?.preferences?.visualTheme === prefsStore?.userPreferences?.visualTheme &&
  authStore?.preferences?.fontSize === prefsStore?.userPreferences?.fontSize;

console.log('🔄 Sincronización correcta:', isSynced ? '✅ SÍ' : '❌ NO');
`);

// ============================================
// 🧪 PRUEBA 4: CAMBIAR PREFERENCIAS MANUALMENTE
// ============================================

console.log('\n🧪 === PRUEBA 4: CAMBIAR PREFERENCIAS MANUALMENTE ===');
console.log('👉 Ejecuta esto DESPUÉS de hacer login:\n');

console.log(`
// Simular actualización de preferencias desde el perfil
const { updatePreferences } = window.__ZUSTAND_STORES__?.auth?.getState?.() || {};
const currentPrefs = window.__ZUSTAND_STORES__?.auth?.getState?.()?.preferences;

if (currentPrefs && updatePreferences) {
  console.log('🔧 Actualizando tema a "dark"...');
  
  updatePreferences({
    ...currentPrefs,
    visualTheme: 'dark'
  });
  
  // Esperar 500ms para ver el cambio
  setTimeout(() => {
    const newTheme = document.documentElement.getAttribute('data-theme');
    console.log('🎨 Nuevo tema en DOM:', newTheme);
    console.log('✅ Cambio aplicado:', newTheme === 'dark' ? 'SÍ' : 'NO');
  }, 500);
} else {
  console.error('❌ Error: authStore no disponible');
}
`);

// ============================================
// 🧪 PRUEBA 5: HACER LOGOUT
// ============================================

console.log('\n🧪 === PRUEBA 5: HACER LOGOUT ===');
console.log('👉 Instrucciones:');
console.log('1. Haz clic en el botón de logout');
console.log('2. Observa la consola para ver la limpieza');
console.log('\n📋 Logs esperados:');
console.log('  🧹 Limpiando preferencias (logout)');
console.log('  ✅ AuthStore: Sesión limpiada localmente');
console.log('\n👉 Después ejecuta esto:\n');

console.log(`
// Verificar que authStore está limpio
const authStore = window.__ZUSTAND_STORES__?.auth?.getState?.();
console.log('🔐 AuthStore después de logout:', {
  isAuthenticated: authStore?.isAuthenticated,
  preferences: authStore?.preferences,
  session: authStore?.session
});

// Verificar que preferencesStore volvió a defaults
const prefsStore = window.__ZUSTAND_STORES__?.preferences?.getState?.();
console.log('🗄️ PreferencesStore después de logout:', prefsStore?.userPreferences);

// Verificar sessionStorage
const sessionData = JSON.parse(sessionStorage.getItem('accessibility-preferences') || '{}');
console.log('📦 SessionStorage después de logout:', sessionData);
`);

// ============================================
// 🧪 PRUEBA 6: VERIFICAR PERSISTENCIA
// ============================================

console.log('\n🧪 === PRUEBA 6: VERIFICAR PERSISTENCIA ===');
console.log('👉 Instrucciones:');
console.log('1. Sin hacer login, cambia manualmente una preferencia:');
console.log('   - Aumenta el tamaño de fuente');
console.log('   - O cambia el tema');
console.log('2. Recarga la página (F5)');
console.log('3. Verifica que las preferencias se mantienen');
console.log('4. Cierra y reabre el navegador');
console.log('5. Verifica que las preferencias se BORRARON (sessionStorage)');

// ============================================
// 🛠️ UTILIDADES DE DEBUG
// ============================================

console.log('\n🛠️ === UTILIDADES DE DEBUG ===');
console.log('👉 Comandos útiles:\n');

console.log(`
// Ver estado completo de preferencesStore
window.__ZUSTAND_STORES__?.preferences?.getState?.()

// Ver estado completo de authStore
window.__ZUSTAND_STORES__?.auth?.getState?.()

// Limpiar sessionStorage manualmente
sessionStorage.removeItem('accessibility-preferences')

// Forzar recarga de preferencias
location.reload()
`);

console.log('\n✅ SCRIPT DE PRUEBAS CARGADO');
console.log('📖 Sigue las instrucciones paso a paso en la consola\n');

// Exponer stores en window para debugging
if (typeof window !== 'undefined') {
    window.__ZUSTAND_STORES__ = window.__ZUSTAND_STORES__ || {};
}
