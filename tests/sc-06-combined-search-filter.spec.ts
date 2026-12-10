import { test, expect } from '@playwright/test';

// Scenario ID: SC-06
// Objective: Verify that combined search and category filters return a strict intersection.
test('SC-06: Boundary - Combined Search + Filter returns strict intersection', async ({ request }) => {
  // KNOWN DEFECT: The /products/search endpoint ignores the 'by_category' parameter.
  test.fail(); // Remove when backend fixes this endpoint

  const apiUrl = 'https://api.practicesoftwaretesting.com';

  // Dynamically fetch category ID to prevent hardcoded ID breakage (same as SC-02)
  const categoriesResponse = await request.get(`${apiUrl}/categories`);
  const categories = await categoriesResponse.json();
  const pliersCategory = categories.find((cat: any) => cat.name === 'Pliers');
  const pliersCategoryId = pliersCategory ? pliersCategory.id : 'fallback-id';

  const response = await request.get(`${apiUrl}/products/search`, {
    params: {
      q: 'hammer',
      by_category: pliersCategoryId,
      page: 1
    }
  });

  expect(response.status()).toBe(200);
  const responseBody = await response.json();

  expect(responseBody).toHaveProperty('data');
  expect(responseBody).toHaveProperty('total');

  // This assertion will fail (receiving 6 instead of 0), which is expected due to the bug.
  expect(responseBody.data.length).toBe(0);
});
