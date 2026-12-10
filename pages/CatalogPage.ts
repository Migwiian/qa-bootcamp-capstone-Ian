import { Page, Locator, expect } from '@playwright/test';

export class CatalogPage {
  readonly page: Page;

  // Locators utilize role-based selectors for resilience against DOM structure changes
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly emptyStateMessage: Locator;
  readonly clearFiltersButton: Locator;
  readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;

    // Primary search controls
    this.searchInput = page.getByRole('searchbox', { name: /search/i });
    this.searchButton = page.getByRole('button', { name: /search/i });

    // Elements expected in the zero-results state per Product Owner requirements
    this.emptyStateMessage = page.getByText(/no results found/i);
    this.clearFiltersButton = page.getByRole('button', { name: /clear filters/i });

    // Selectors used to verify the absence of product cards in the grid.
    // Prioritizes data-testid, falls back to specific structural classes to avoid matching generic <article> tags.
    this.productCards = page.locator('[data-testid="product-card"], .product-card, .products article');
  }

  async goto() {
    await this.page.goto('/');
  }

  async searchFor(term: string) {
    // fill() clears existing text and waits for the element to be actionable
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  async assertEmptyStateVisible() {
    // Auto-waits for the element to appear in the DOM
    await expect(this.emptyStateMessage).toBeVisible();
  }

  async assertClearFiltersButtonVisible() {
    await expect(this.clearFiltersButton).toBeVisible();
  }

  async assertNoProductCardsDisplayed() {
    await expect(this.productCards).toHaveCount(0);
  }
}
