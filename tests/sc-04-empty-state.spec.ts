import { test } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';

test('SC-04: Negative - Zero results (Empty State)', async ({ page }) => {
  // KNOWN DEFECT: Live site shows blank grid instead of "No results found" message
  test.fail(); // Remove when defect is fixed

  const catalogPage = new CatalogPage(page);
  await catalogPage.goto();
  await catalogPage.searchFor('xyz123nonexistent');


  await catalogPage.assertEmptyStateVisible();
  await catalogPage.assertClearFiltersButtonVisible();
  await catalogPage.assertNoProductCardsDisplayed();
});
