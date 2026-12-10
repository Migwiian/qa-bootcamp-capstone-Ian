import { test, expect } from '@playwright/test';

test('SC-06: Boundary - Combined Search + Filter returns strict intersection', async ({ request }) => {
  // KNOWN DEFECT: The /products/search endpoint ignores the 'by_category' parameter.
  // Expected: 0 results. Actual: Returns all items matching the search query, ignoring the category.
  test.fail(); // Remove when backend fixes this endpoint

  const pliersCategoryId = '01M9CX2KTJ5WAVT37JHBKPK5JC';
  const searchQuery = 'hammer';
  const apiUrl = 'https://api.practicesoftwaretesting.com/products/search';

  const response = await request.get(apiUrl, {
    params: {
      q: searchQuery,
      by_category: pliersCategoryId,
      page: 1
    }
  });

  expect(response.status()).toBe(200);
  const responseBody = await response.json();

  expect(responseBody).toHaveProperty('data');
  expect(responseBody).toHaveProperty('total');

  // This assertion will fail (receiving 6 instead of 0), which is expected due to the bug.
  expect(responseBody.data).toBeInstanceOf(Array);
  expect(responseBody.data.length).toBe(0);
  expect(responseBody.total).toBe(0);
});
