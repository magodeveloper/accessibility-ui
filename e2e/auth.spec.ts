import { test, expect } from '@playwright/test';

import { TEST_IDS } from '../src/__tests__/utils/testIds';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('user can login successfully', async ({ page }) => {
    // Navigate to login page
    await page.click(`[data-testid="${TEST_IDS.NAV_HOME}"]`);
    await page.click('text=Sign In');

    // Fill login form
    await page.fill(`[data-testid="${TEST_IDS.EMAIL_INPUT}"]`, 'test@example.com');
    await page.fill(`[data-testid="${TEST_IDS.PASSWORD_INPUT}"]`, 'password123');

    // Submit login
    await page.click(`[data-testid="${TEST_IDS.LOGIN_BUTTON}"]`);

    // Verify successful login
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('text=Welcome back')).toBeVisible();

    // Verify user menu is available
    await expect(page.locator(`[data-testid="${TEST_IDS.NAV_PROFILE}"]`)).toBeVisible();
  });

  test('user cannot login with invalid credentials', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Fill login form with invalid credentials
    await page.fill(`[data-testid="${TEST_IDS.EMAIL_INPUT}"]`, 'invalid@example.com');
    await page.fill(`[data-testid="${TEST_IDS.PASSWORD_INPUT}"]`, 'wrongpassword');

    // Submit login
    await page.click(`[data-testid="${TEST_IDS.LOGIN_BUTTON}"]`);

    // Verify error message
    await expect(page.locator(`[data-testid="${TEST_IDS.ERROR_MESSAGE}"]`)).toBeVisible();
    await expect(page.locator('text=Invalid credentials')).toBeVisible();

    // Verify still on login page
    await expect(page).toHaveURL('/login');
  });

  test('user can register new account', async ({ page }) => {
    // Navigate to register page
    await page.goto('/register');

    // Fill registration form
    await page.fill('input[name="name"]', 'New User');
    await page.fill(`[data-testid="${TEST_IDS.EMAIL_INPUT}"]`, 'newuser@example.com');
    await page.fill(`[data-testid="${TEST_IDS.PASSWORD_INPUT}"]`, 'newpassword123');
    await page.fill('input[name="confirmPassword"]', 'newpassword123');

    // Accept terms
    await page.check('input[name="acceptTerms"]');

    // Submit registration
    await page.click(`[data-testid="${TEST_IDS.REGISTER_BUTTON}"]`);

    // Verify successful registration
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('text=Welcome to Accessibility UI')).toBeVisible();
  });

  test('user can logout', async ({ page }) => {
    // Login first (assuming we have a login helper)
    await loginUser(page, 'test@example.com', 'password123');

    // Verify logged in
    await expect(page).toHaveURL('/dashboard');

    // Open user menu and logout
    await page.click(`[data-testid="${TEST_IDS.NAV_PROFILE}"]`);
    await page.click(`[data-testid="${TEST_IDS.LOGOUT_BUTTON}"]`);

    // Verify logged out
    await expect(page).toHaveURL('/');
    await expect(page.locator('text=Sign In')).toBeVisible();
  });

  test('password reset flow works', async ({ page }) => {
    // Navigate to login page
    await page.goto('/login');

    // Click forgot password
    await page.click('text=Forgot password?');
    await expect(page).toHaveURL('/forgot-password');

    // Fill email
    await page.fill(`[data-testid="${TEST_IDS.EMAIL_INPUT}"]`, 'test@example.com');

    // Submit request
    await page.click('button[type="submit"]');

    // Verify success message
    await expect(page.locator(`[data-testid="${TEST_IDS.SUCCESS_MESSAGE}"]`)).toBeVisible();
    await expect(page.locator('text=Password reset email sent')).toBeVisible();
  });
});

// Helper function for login
async function loginUser(page: any, email: string, password: string) {
  await page.goto('/login');
  await page.fill(`[data-testid="${TEST_IDS.EMAIL_INPUT}"]`, email);
  await page.fill(`[data-testid="${TEST_IDS.PASSWORD_INPUT}"]`, password);
  await page.click(`[data-testid="${TEST_IDS.LOGIN_BUTTON}"]`);
  await page.waitForURL('/dashboard');
}
