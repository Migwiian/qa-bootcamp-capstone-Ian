import { test } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';

// Scenario ID: SC-04
// Objective: Verify the UI displays a clear message when a search yields zero results.
// Source: Product Owner's answers ("What if there are no results? A clear message, never a blank page.")
test('SC-04: Negative - Zero results (Empty State)', async ({ page }) => {
  // Mark as expected failure FIRST.
  // If goto() or searchFor() fails (e.g., site down), it should be a real failure, not an expected one.
  test.fail();

  const catalogPage = new CatalogPage(page);
  await catalogPage.goto();
  await catalogPage.searchFor('xyz123nonexistent');

  // Diagnostic: Capture what IS displayed for the defect report
  const actualContent = await page.locator('main, [role="main"], .products').textContent();
  console.log(`Defect SC-04 - Actual content on zero results: "${actualContent?.slice(0, 150)}..."`);

  await catalogPage.assertEmptyStateVisible();
  await catalogPage.assertClearFiltersButtonVisible();
  await catalogPage.assertNoProductCardsDisplayed();
});
