import { test, expect } from '@playwright/test';

// Credenciales de prueba válidas
const TEST_CREDENTIALS = {
  email: 'user@outlook.com',
  password: 'TestingG7&',
};

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Limpiar sessionStorage y cookies antes de cada test
    await page.goto('/');
    await page.evaluate(() => {
      sessionStorage.clear();
      localStorage.clear();
    });
  });

  test('user can login successfully', async ({ page }) => {
    console.log('🧪 TEST: Login exitoso');

    // Ir a la página de login
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Verificar que estamos en la página de login
    await expect(page).toHaveURL('/login');
    await expect(
      page.locator('h1:has-text("Iniciar sesión"), h1:has-text("Sign In")'),
    ).toBeVisible();

    // Fill login form usando el atributo name de los campos
    await page.fill('input[name="email"]', TEST_CREDENTIALS.email);
    await page.fill('input[name="password"]', TEST_CREDENTIALS.password);

    // Submit login (botón con tipo submit)
    await page.click('button[type="submit"]');

    // Esperar navegación y verificar login exitoso
    await page.waitForURL('/', { timeout: 10000 });

    // Verificar que el botón de logout está visible (usuario autenticado)
    await expect(page.locator('button:has(svg[data-testid="LogoutIcon"])')).toBeVisible({
      timeout: 5000,
    });

    console.log('✅ Login exitoso verificado');
  });

  test('user cannot login with invalid credentials', async ({ page }) => {
    console.log('🧪 TEST: Login con credenciales inválidas');

    // Navigate to login page
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Fill login form with invalid credentials
    await page.fill('input[name="email"]', 'invalid@example.com');
    await page.fill('input[name="password"]', 'wrongpassword');

    // Submit login
    await page.click('button[type="submit"]');

    // Esperar un poco para que se muestre el error
    await page.waitForTimeout(2000);

    // Verify error message (puede ser un Box con color error o un Alert)
    const errorVisible =
      (await page
        .locator('text=/Invalid credentials|Credenciales inválidas|Error/i')
        .isVisible()
        .catch(() => false)) ||
      (await page
        .locator('[role="alert"]')
        .isVisible()
        .catch(() => false)) ||
      (await page
        .locator('div[class*="error"]')
        .isVisible()
        .catch(() => false));

    expect(errorVisible).toBeTruthy();

    // Verify still on login page
    await expect(page).toHaveURL('/login');

    console.log('✅ Error de login verificado');
  });

  test.skip('user can register new account', async ({ page }) => {
    // SKIP: Feature de registro no está implementada aún
    console.log('⏭️  TEST SKIPPED: Registro de usuario no implementado');

    // Navigate to register page
    await page.goto('/register');

    // Fill registration form
    await page.fill('input[name="name"]', 'New User');
    await page.fill('input[name="email"]', 'newuser@example.com');
    await page.fill('input[name="password"]', 'newpassword123');
    await page.fill('input[name="confirmPassword"]', 'newpassword123');

    // Accept terms
    await page.check('input[name="acceptTerms"]');

    // Submit registration
    await page.click('button[type="submit"]');

    // Verify successful registration
    await expect(page).toHaveURL('/');
  });

  test('user can logout', async ({ page }) => {
    console.log('🧪 TEST: Logout de usuario');

    // Login first
    await loginUser(page, TEST_CREDENTIALS.email, TEST_CREDENTIALS.password);

    // Verify logged in (puede redirigir a / o /dashboard)
    // Esperar que esté en alguna de estas URLs
    const currentUrl = page.url();
    const isLoggedIn =
      currentUrl.includes('/dashboard') ||
      currentUrl === 'http://localhost:3000/' ||
      currentUrl.endsWith('/');

    expect(isLoggedIn).toBeTruthy();

    // Verificar que el botón de logout está visible
    await expect(page.locator('button:has(svg[data-testid="LogoutIcon"])')).toBeVisible();

    // Click logout button
    const logoutButton = page
      .locator('button:has-text("Logout"), button:has-text("Cerrar sesión")')
      .first();

    if (await logoutButton.isVisible({ timeout: 2000 }).catch(() => false)) {
      await logoutButton.click();
    } else {
      // Si no hay texto, buscar por ícono
      await page.locator('button:has(svg[data-testid="LogoutIcon"])').first().click();
    }

    // Esperar redirección a login
    await page.waitForURL('**/login', { timeout: 5000 });

    // Verify logged out - botón de Sign In visible
    await expect(
      page.locator('button:has-text("Sign In"), button:has-text("Iniciar sesión")'),
    ).toBeVisible({
      timeout: 5000,
    });

    console.log('✅ Logout exitoso verificado');
  });

  test.skip('password reset flow works', async ({ page }) => {
    // SKIP: Feature de reset password no está implementada completamente
    console.log('⏭️  TEST SKIPPED: Reset de contraseña no implementado');

    // Navigate to login page
    await page.goto('/login');

    // Click forgot password
    await page.click('text=Forgot password?');
    await expect(page).toHaveURL('/forgot-password');

    // Fill email
    await page.fill('input[name="email"]', 'test@example.com');

    // Submit request
    await page.click('button[type="submit"]');

    // Verify success message
    await expect(page.locator('[role="alert"]')).toBeVisible();
  });
});

// Helper function for login
async function loginUser(page: any, email: string, password: string) {
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  // Puede redirigir a / o /dashboard
  await page.waitForLoadState('networkidle', { timeout: 10000 });
  await page.waitForTimeout(1000); // Esperar a que complete la navegación
}
