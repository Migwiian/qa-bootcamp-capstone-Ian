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

    // USER'S DOM-SPECIFIC SELECTORS: Highly reliable and precise
    this.searchInput = page.locator('#search-query');
    this.searchButton = page.locator('button[type="submit"], .btn-search, button:has-text("Search")').first();

    this.emptyStateMessage = page.getByText(/no results found/i);
    this.clearFiltersButton = page.getByRole('button', { name: /clear filters/i });

    // Target the specific element that holds the product name text
    this.productTitles = page.locator('.card-title, h5.card-title, .product-name');
  }

  async goto() {
    await this.page.goto('/');
    // domcontentloaded is instant and reliable for SPAs. networkidle causes hangs.
    await this.page.waitForLoadState('domcontentloaded');
  }

  async searchFor(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();

    // Auto-wait for EITHER the results to appear OR the empty state to appear.
    // This prevents hanging if the search returns 0 results.
    await Promise.race([
      this.productTitles.first().waitFor({ state: 'visible', timeout: 5000 }),
      this.emptyStateMessage.waitFor({ state: 'visible', timeout: 5000 })
    ]).catch(() => {
      // Fallback: if neither appears in 5s, just wait 1s and proceed
      this.page.waitForTimeout(1000);
    });
  }

  async assertEmptyStateVisible() {
    await expect(this.emptyStateMessage).toBeVisible();
  }

  async assertClearFiltersButtonVisible() {
    await expect(this.clearFiltersButton).toBeVisible();
  }

  async assertNoProductCardsDisplayed() {
    await expect(this.productTitles).toHaveCount(0);
  }

  async assertSearchResultsContain(term: string) {
    // NATIVE ASSERTION: Auto-retries, handles case-insensitivity and whitespace natively.
    await expect(this.productTitles.first()).toContainText(term, { ignoreCase: true });
  }
}
