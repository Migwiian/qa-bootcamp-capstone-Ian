import { test } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';

// Scenario ID: SC-01
// Objective: Verify search returns products matching the query term
test('SC-01: Positive - Search by product name', async ({ page }) => {
  const catalogPage = new CatalogPage(page);
  await catalogPage.goto();

  await catalogPage.searchFor('hammer');

  // Verify the first product in the results contains the search term
  await catalogPage.assertSearchResultsContain('hammer');
});
