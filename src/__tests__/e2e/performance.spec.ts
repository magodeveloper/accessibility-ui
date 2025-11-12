import { test, expect } from '@playwright/test';

test.describe('Performance Tests', () => {
  test('homepage performance metrics', async ({ page }) => {
    // Start measuring performance
    await page.goto('/', { waitUntil: 'networkidle' });

    // Measure Core Web Vitals
    const performanceMetrics = await page.evaluate(() => {
      return new Promise(resolve => {
        new PerformanceObserver(list => {
          const entries = list.getEntries();
          const metrics = {};

          entries.forEach(entry => {
            if (entry.entryType === 'paint') {
              metrics[entry.name] = entry.startTime;
            }
            if (entry.entryType === 'largest-contentful-paint') {
              metrics.lcp = entry.startTime;
            }
            if (entry.entryType === 'first-input') {
              metrics.fid = entry.processingStart - entry.startTime;
            }
          });

          // Get CLS (Cumulative Layout Shift)
          metrics.cls = 0;
          new PerformanceObserver(list => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                metrics.cls += entry.value;
              }
            }
          }).observe({ entryTypes: ['layout-shift'] });

          setTimeout(() => resolve(metrics), 2000);
        }).observe({ entryTypes: ['paint', 'largest-contentful-paint', 'first-input'] });
      });
    });

    // Performance assertions (sincronizados con lighthouserc.json)
    expect(performanceMetrics['first-contentful-paint']).toBeLessThan(1800); // FCP < 1.8s (Google "Good")
    expect(performanceMetrics.lcp).toBeLessThan(2500); // LCP < 2.5s (Google "Good")
    expect(performanceMetrics.cls).toBeLessThan(0.1); // CLS < 0.1 (Google "Good")

    if (performanceMetrics.fid) {
      expect(performanceMetrics.fid).toBeLessThan(100); // FID < 100ms (Google "Good")
    }
  });

  test('page load under stress', async ({ page, context }) => {
    // Simulate slow network
    await context.route('**/*', route => {
      setTimeout(() => route.continue(), Math.random() * 100);
    });

    const startTime = Date.now();
    await page.goto('/');
    const endTime = Date.now();

    const loadTime = endTime - startTime;
    expect(loadTime).toBeLessThan(5000); // Should load within 5s even with delays
  });

  test('memory usage during navigation', async ({ page }) => {
    // Navigate through multiple pages
    const pages = ['/', '/login', '/dashboard', '/preferences'];

    for (const path of pages) {
      await page.goto(path);

      // Measure memory usage
      const memoryInfo = await page.evaluate(() => {
        if ('memory' in performance) {
          return {
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize,
            jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
          };
        }
        return null;
      });

      if (memoryInfo) {
        // Memory usage should not exceed 50MB for a simple UI
        expect(memoryInfo.usedJSHeapSize).toBeLessThan(50 * 1024 * 1024);
      }
    }
  });

  test('bundle size analysis', async ({ page }) => {
    // Intercept and measure resource sizes
    const resourceSizes = new Map();

    page.on('response', async response => {
      if (response.url().includes('.js') || response.url().includes('.css')) {
        const buffer = await response.body();
        resourceSizes.set(response.url(), buffer.length);
      }
    });

    await page.goto('/');

    // Check main bundle size
    let totalJSSize = 0;
    let totalCSSSize = 0;

    for (const [url, size] of resourceSizes) {
      if (url.includes('.js')) {
        totalJSSize += size;
      }
      if (url.includes('.css')) {
        totalCSSSize += size;
      }
    }

    // Bundle size assertions (adjust based on your app)
    expect(totalJSSize).toBeLessThan(1024 * 1024); // JS bundle < 1MB
    expect(totalCSSSize).toBeLessThan(200 * 1024); // CSS bundle < 200KB
  });
});
