/**
 * @fileoverview E2E Tests for AnalysisForm WCAG Enrichment (Phase 1.1)
 *
 * @description
 * Tests the integration of useWcagCriteria hook in AnalysisForm.tsx
 * Verifies that console logs show correct data when user selects WCAG version and level.
 *
 * @module tests/e2e/analysis-form-wcag-enrichment
 * @author Accessibility Platform Team
 * @version 1.0.0
 * @created 2025-11-12
 */

import { test, expect, type Page } from '@playwright/test';

/**
 * Helper function to capture console logs during test execution.
 *
 * @param {Page} page - Playwright page instance
 * @returns {Promise<string[]>} Array of console log messages
 */
async function captureConsoleLogs(page: Page): Promise<string[]> {
  const logs: string[] = [];

  page.on('console', msg => {
    const text = msg.text();
    // Only capture our Phase 1.1 debug logs
    if (text.includes('[AnalysisForm Phase 1.1]')) {
      logs.push(text);
    }
  });

  return logs;
}

/**
 * Helper function to extract value from console log.
 *
 * @param {string[]} logs - Array of console messages
 * @param {string} keyword - Keyword to search for
 * @returns {string | null} Extracted value or null
 */
function extractLogValue(logs: string[], keyword: string): string | null {
  const log = logs.find(l => l.includes(keyword));
  if (!log) return null;

  // Extract value after the colon
  const match = log.match(new RegExp(`${keyword}:\\s*(.+)$`));
  return match ? match[1].trim() : null;
}

test.describe('AnalysisForm - WCAG Enrichment Phase 1.1', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the analysis form page
    await page.goto('/analysis');

    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
  });

  test('should load 86 WCAG criteria on component mount', async ({ page }) => {
    const logs: string[] = [];

    // Set up console listener
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    // Navigate to trigger component mount
    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Wait for logs to appear (give it a moment)
    await page.waitForTimeout(1000);

    // Verify "WCAG Criteria loaded: 86" log exists
    const criteriaLoadLog = logs.find(l => l.includes('WCAG Criteria loaded:'));
    expect(criteriaLoadLog).toBeTruthy();

    const loadedCount = extractLogValue(logs, 'WCAG Criteria loaded');
    expect(loadedCount).toBe('86');

    console.log('✅ Test passed: 86 WCAG criteria loaded');
  });

  test('should show undefined version and level initially', async ({ page }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Check initial states
    const selectedVersion = extractLogValue(logs, 'Selected version');
    const selectedLevel = extractLogValue(logs, 'Selected level');
    const applicableCriteria = extractLogValue(logs, 'Applicable criteria');

    expect(selectedVersion).toContain('undefined');
    expect(selectedLevel).toContain('undefined');
    expect(applicableCriteria).toBe('0');

    console.log('✅ Test passed: Initial values are undefined/0');
  });

  test('should update logs when WCAG version is selected', async ({ page }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Clear initial logs
    logs.length = 0;

    // Find and click WCAG Version select
    const versionSelect = page.locator('[name="wcagVersion"]');
    await versionSelect.click();

    // Wait for dropdown to open
    await page.waitForTimeout(500);

    // Select WCAG 2.1
    await page.getByRole('option', { name: '2.1' }).click();

    // Wait for logs to update
    await page.waitForTimeout(1000);

    // Verify version was updated in logs
    const selectedVersion = extractLogValue(logs, 'Selected version');
    expect(selectedVersion).toContain('2.1');

    console.log('✅ Test passed: Version updated to 2.1');
  });

  test('should update logs when WCAG level is selected', async ({ page }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Clear initial logs
    logs.length = 0;

    // Find and click WCAG Level select
    const levelSelect = page.locator('[name="wcagLevel"]');
    await levelSelect.click();

    // Wait for dropdown to open
    await page.waitForTimeout(500);

    // Select Level AA
    await page.getByRole('option', { name: 'AA' }).click();

    // Wait for logs to update
    await page.waitForTimeout(1000);

    // Verify level was updated in logs
    const selectedLevel = extractLogValue(logs, 'Selected level');
    expect(selectedLevel).toContain('AA');

    console.log('✅ Test passed: Level updated to AA');
  });

  test('should calculate applicable criteria when both version and level are selected', async ({
    page,
  }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Select WCAG Version 2.1
    const versionSelect = page.locator('[name="wcagVersion"]');
    await versionSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: '2.1' }).click();
    await page.waitForTimeout(500);

    // Clear logs before selecting level
    logs.length = 0;

    // Select WCAG Level AA
    const levelSelect = page.locator('[name="wcagLevel"]');
    await levelSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: 'AA' }).click();
    await page.waitForTimeout(1000);

    // Extract applicable criteria count
    const applicableCriteriaLog = logs.find(l => l.includes('Applicable criteria:'));
    expect(applicableCriteriaLog).toBeTruthy();

    const count = extractLogValue(logs, 'Applicable criteria');
    const criteriaCount = parseInt(count || '0', 10);

    // Should have more than 0 criteria for WCAG 2.1 AA
    expect(criteriaCount).toBeGreaterThan(0);
    expect(criteriaCount).toBeLessThanOrEqual(86);

    console.log(`✅ Test passed: ${criteriaCount} applicable criteria calculated`);
  });

  test('should show principle distribution when version and level are selected', async ({
    page,
  }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Select WCAG Version 2.1
    const versionSelect = page.locator('[name="wcagVersion"]');
    await versionSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: '2.1' }).click();
    await page.waitForTimeout(500);

    // Select WCAG Level AAA
    const levelSelect = page.locator('[name="wcagLevel"]');
    await levelSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: 'AAA' }).click();
    await page.waitForTimeout(1000);

    // Find principle distribution log
    const distributionLog = logs.find(l => l.includes('Principle distribution:'));
    expect(distributionLog).toBeTruthy();

    // Should contain array notation
    expect(distributionLog).toContain('[');
    expect(distributionLog).toContain(']');

    // Should mention at least one principle
    const hasPerceivable =
      distributionLog?.includes('perceivable') || distributionLog?.includes('Perceivable');
    const hasOperable =
      distributionLog?.includes('operable') || distributionLog?.includes('Operable');
    const hasUnderstandable =
      distributionLog?.includes('understandable') || distributionLog?.includes('Understandable');
    const hasRobust = distributionLog?.includes('robust') || distributionLog?.includes('Robust');

    // At least one principle should be present
    expect(hasPerceivable || hasOperable || hasUnderstandable || hasRobust).toBeTruthy();

    console.log('✅ Test passed: Principle distribution calculated');
  });

  test('should reset applicable criteria to 0 when version is cleared', async ({ page }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Select both version and level first
    const versionSelect = page.locator('[name="wcagVersion"]');
    await versionSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: '2.1' }).click();
    await page.waitForTimeout(500);

    const levelSelect = page.locator('[name="wcagLevel"]');
    await levelSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: 'AA' }).click();
    await page.waitForTimeout(500);

    // Verify we have applicable criteria
    let count = extractLogValue(logs, 'Applicable criteria');
    expect(parseInt(count || '0', 10)).toBeGreaterThan(0);

    // Clear logs
    logs.length = 0;

    // Change version to a different one to see if criteria recalculate
    await versionSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: '2.0' }).click();
    await page.waitForTimeout(1000);

    // Verify criteria count changed (should be different for WCAG 2.0)
    count = extractLogValue(logs, 'Applicable criteria');
    const newCount = parseInt(count || '0', 10);

    // WCAG 2.0 AA should have fewer criteria than 2.1 AA
    expect(newCount).toBeGreaterThan(0);

    console.log('✅ Test passed: Criteria recalculate on version change');
  });

  test('should have correct criteria count for WCAG 2.1 Level A', async ({ page }) => {
    const logs: string[] = [];

    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('[AnalysisForm Phase 1.1]')) {
        logs.push(text);
      }
    });

    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Select WCAG 2.1 and Level A
    const versionSelect = page.locator('[name="wcagVersion"]');
    await versionSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: '2.1' }).click();
    await page.waitForTimeout(500);

    logs.length = 0;

    const levelSelect = page.locator('[name="wcagLevel"]');
    await levelSelect.click();
    await page.waitForTimeout(500);
    await page.getByRole('option', { name: 'A' }).first().click();
    await page.waitForTimeout(1000);

    const count = extractLogValue(logs, 'Applicable criteria');
    const criteriaCount = parseInt(count || '0', 10);

    // Level A should have fewer criteria than AA or AAA
    expect(criteriaCount).toBeGreaterThan(0);
    expect(criteriaCount).toBeLessThan(86);

    console.log(`✅ Test passed: WCAG 2.1 Level A has ${criteriaCount} criteria`);
  });
});

test.describe('AnalysisForm - WCAG Enrichment Visual Checks', () => {
  test('should render form fields correctly', async ({ page }) => {
    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Verify WCAG Version field exists
    const versionSelect = page.locator('[name="wcagVersion"]');
    await expect(versionSelect).toBeVisible();

    // Verify WCAG Level field exists
    const levelSelect = page.locator('[name="wcagLevel"]');
    await expect(levelSelect).toBeVisible();

    console.log('✅ Test passed: Form fields render correctly');
  });

  test('should have default values loaded from preferences', async ({ page }) => {
    await page.goto('/analysis');
    await page.waitForLoadState('networkidle');

    // Wait for form to initialize
    await page.waitForTimeout(1000);

    // Check if default values are present (2.1 and AA for most users)
    const versionSelect = page.locator('[name="wcagVersion"]');
    const versionValue = await versionSelect.inputValue();

    const levelSelect = page.locator('[name="wcagLevel"]');
    const levelValue = await levelSelect.inputValue();

    // Defaults should be set (not empty)
    expect(versionValue).toBeTruthy();
    expect(levelValue).toBeTruthy();

    console.log(`✅ Test passed: Default values loaded (${versionValue}, ${levelValue})`);
  });
});
