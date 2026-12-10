import { test } from '@playwright/test';
import { CatalogPage } from '../pages/CatalogPage';

test('SC-01: Positive - Search by product name', async ({ page }) => {
  const catalogPage = new CatalogPage(page);
  await catalogPage.goto();
  await catalogPage.searchFor('hammer');
  await catalogPage.assertSearchResultsContain('hammer');
});
