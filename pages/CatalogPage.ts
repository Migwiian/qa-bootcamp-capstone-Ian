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
    this.searchInput = page.getByPlaceholder(/search/i).or(page.locator('input[type="search"]'));
    this.searchButton = page.getByRole('button', { name: /search/i });
    this.emptyStateMessage = page.getByText(/no results found/i);
    this.clearFiltersButton = page.getByRole('button', { name: /clear filters/i });
    this.productTitles = page.locator('.card .card-title, .card h5');
  }

  async goto() {
    await this.page.goto('/');
    // domcontentloaded is instant and reliable for SPAs. networkidle causes hangs.
    await this.page.waitForLoadState('domcontentloaded');
  }

  async searchFor(term: string) {
    await this.searchInput.fill(term);
    await this.searchButton.click();

    // Wait for EITHER the results to appear OR the empty state to appear.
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
    await expect(this.productTitles.first()).toBeVisible({ timeout: 5000 });
    const firstProductName = await this.productTitles.first().textContent();
    expect(firstProductName?.toLowerCase()).toContain(term.toLowerCase());
  }
}
