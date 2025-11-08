import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test.describe('Accessibility Tests', () => {
  test('homepage should not have accessibility violations', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('login page should not have accessibility violations', async ({ page }) => {
    await page.goto('/login');

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper keyboard navigation', async ({ page }) => {
    await page.goto('/');

    // Test tab navigation
    await page.keyboard.press('Tab');
    const firstFocusable = await page.evaluate(() => document.activeElement?.tagName);
    expect(firstFocusable).toBeTruthy();

    // Test skip link if present
    const skipLink = page.locator('a[href="#main"]');
    if ((await skipLink.count()) > 0) {
      await skipLink.focus();
      await page.keyboard.press('Enter');
      const mainContent = await page.locator('#main').isVisible();
      expect(mainContent).toBe(true);
    }
  });

  test('should have proper focus management in modals', async ({ page }) => {
    await page.goto('/');

    // Look for modal trigger
    const modalTrigger = page.locator('[data-testid*="modal"], [data-testid*="dialog"]').first();

    if ((await modalTrigger.count()) > 0) {
      await modalTrigger.click();

      // Check if focus is trapped in modal
      await page.keyboard.press('Tab');
      const focusedElement = await page.evaluate(() =>
        document.activeElement?.closest('[role="dialog"]'),
      );
      expect(focusedElement).toBeTruthy();
    }
  });

  test('should have proper color contrast', async ({ page }) => {
    await page.goto('/');

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();

    const colorContrastViolations = accessibilityScanResults.violations.filter(
      violation => violation.id === 'color-contrast',
    );

    expect(colorContrastViolations).toEqual([]);
  });
});
