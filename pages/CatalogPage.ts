import { Page, Locator, expect } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;

  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly emptyStateMessage: Locator;
  readonly clearFiltersButton: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;

    // Resilient locator chain: tries placeholder first, falls back to input type
    this.searchInput = page.getByPlaceholder(/search/i).or(page.locator('input[type="search"]'));
    this.searchButton = page.getByRole('button', { name: /search/i });

    this.emptyStateMessage = page.getByText(/no results found/i);
    this.clearFiltersButton = page.getByRole('button', { name: /clear filters/i });

    this.productCards = page.locator('[data-testid="product-card"], .product-card, .products article');
  }

  async goto() {
    await this.page.goto('/');
    // Ensure SPA has fully hydrated and network requests have settled
    await this.page.waitForLoadState('networkidle');
  }

  async searchFor(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async assertEmptyStateVisible() {
    await expect(this.emptyStateMessage).toBeVisible();
  }

  async assertClearFiltersButtonVisible() {
    await expect(this.clearFiltersButton).toBeVisible();
  }

  async assertNoProductCardsDisplayed() {
    await expect(this.productCards).toHaveCount(0);
  }
}
