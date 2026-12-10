import { Page, Locator, expect } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly emptyStateMessage: Locator;
  readonly clearFiltersButton: Locator;
  readonly productTitles: Locator;

  constructor(page: Page) {
    this.page = page;

    this.searchInput = page.locator('#search-query');
    this.searchButton = page.locator('button[type="submit"], .btn-search, button:has-text("Search")').first();

    this.emptyStateMessage = page.getByText(/no results found/i);
    this.clearFiltersButton = page.getByRole('button', { name: /clear filters/i });

    this.productTitles = page.locator('.card-title, h5.card-title, .product-name');
  }

  async goto() {
    await this.page.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
  }


  // Do not wait here. Let the assertions handle the timing.
  async searchFor(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async assertEmptyStateVisible() {
    // Auto-waits for the message to appear
    await expect(this.emptyStateMessage).toBeVisible();
  }

  async assertClearFiltersButtonVisible() {
    await expect(this.clearFiltersButton).toBeVisible();
  }

  async assertNoProductCardsDisplayed() {
    // Auto-waits until the count is 0.
    // If "Combination Pliers" is still on screen, it will wait for it to disappear.
    await expect(this.productTitles).toHaveCount(0);
  }

  // This completely ignores "Combination Pliers" because it doesn't contain "hammer".
  // It will auto-retry until a title containing "hammer" becomes visible.
  async assertSearchResultsContain(term: string) {
    await expect(this.productTitles.filter({ hasText: term }).first()).toBeVisible();
  }
}
