import { test, expect } from '@playwright/test';

// Scenario ID: SC-06
// Objective: Verify that combined search and category filters return a strict intersection.
// Source: Product Owner's answers ("Can search, category and price filters be combined? Yes, all of them apply together.")
test('SC-06: Boundary - Combined Search + Filter returns strict intersection', async ({ request }) => {
  // Known stable category ID for "Pliers" retrieved during Day 1 exploration
  const pliersCategoryId = '01M9CX2KTJ5WAVT37JHBKPK5JC';
  const searchQuery = 'hammer';

  // Execute GET request to the search endpoint with combined parameters
  const response = await request.get(`/products/search`, {
    params: {
      q: searchQuery,
      by_category: pliersCategoryId,
      page: 1
    }
  });

  // Assert HTTP status is successful
  expect(response.status()).toBe(200);

  // Parse the JSON response body
  const responseBody = await response.json();

  // Schema Validation: Verify response structure hasn't changed (regression protection)
  expect(responseBody).toHaveProperty('data');
  expect(responseBody).toHaveProperty('total');
  expect(responseBody).toHaveProperty('current_page');

  // Contract Verification:
  // A strict intersection of "hammer" and "Pliers" must yield 0 results.
  // This assertion is deterministic and immune to live catalog additions/removals.
  expect(responseBody.data).toBeInstanceOf(Array);
  expect(responseBody.data.length).toBe(0);
  expect(responseBody.total).toBe(0);
});
