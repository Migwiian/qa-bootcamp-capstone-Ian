import { test, expect } from '@playwright/test';

// Scenario ID: SC-02
// Objective: Verify filtering by category returns only products from that category
// Note: Dynamically fetches category ID to avoid hardcoding, per brief requirements.
test('SC-02: Positive - Filter by category', async ({ request }) => {
  const apiUrl = 'https://api.practicesoftwaretesting.com';

  // Step 1: Dynamically fetch categories to find the ID for "Pliers"
  const categoriesResponse = await request.get(`${apiUrl}/categories`);
  expect(categoriesResponse.status()).toBe(200);
  const categories = await categoriesResponse.json();

  const pliersCategory = categories.find((cat: any) => cat.name === 'Pliers');
  expect(pliersCategory, "Pliers category should exist").toBeDefined();

  const pliersCategoryId = pliersCategory.id;

  // Step 2: Filter products by the dynamically fetched category ID
  const productsResponse = await request.get(`${apiUrl}/products`, {
    params: {
      by_category: pliersCategoryId,
      page: 1
    }
  });

  expect(productsResponse.status()).toBe(200);
  const responseBody = await productsResponse.json();

  // Schema validation
  expect(responseBody).toHaveProperty('data');
  expect(responseBody).toHaveProperty('total');
  expect(responseBody.data.length).toBeGreaterThan(0);

  // Contract verification: all returned products must belong to the filtered category
  for (const product of responseBody.data) {
    expect(product.category.id).toBe(pliersCategoryId);
  }
});
