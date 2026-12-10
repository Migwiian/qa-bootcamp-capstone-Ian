# Defect Reports - Toolshop Release 2.4 Testing
**Tester:** Ian Migwi
**Date:** 10 December 2026
**Environment:** Chromium via Playwright, Live site at https://practicesoftwaretesting.com/

---

## Defect 1: Empty search results display blank grid instead of user-friendly message

- **Where:** Product search page (`https://practicesoftwaretesting.com/`)
- **Environment:** Chromium via Playwright, 10 December 2026, https://practicesoftwaretesting.com/
- **Steps to repeat:**
  1. Navigate to the Toolshop homepage
  2. Enter a non-existent search term (e.g., `xyz123nonexistent`) into the search box
  3. Click the Search button
  4. Observe the product grid area
- **Expected:** A clear "No results found" message should be displayed, along with a "Clear filters" action button. (Source: Product Owner's answers - "What if there are no results? A clear message, never a blank page.")
- **Actual:** The product grid area is completely blank. No message, no call-to-action, and no indication of whether the page is still loading or has genuinely returned zero results.
- **Evidence:** Automated test `tests/sc-04-empty-state.spec.ts` reproduces this consistently. Playwright trace available in `test-results/`.
- **Severity:** **High** - This is a critical UX failure that violates the Product Owner's explicit requirement. Shoppers cannot distinguish between "still loading" and "no products match your search," leading to confusion, abandoned searches, and potential lost sales. It also fails accessibility standards (screen readers have nothing to announce).

---

## Defect 2: `/products/search` API endpoint ignores the `by_category` filter parameter

- **Where:** API endpoint `https://api.practicesoftwaretesting.com/products/search`
- **Environment:** Playwright `request` fixture, 10 December 2026, https://api.practicesoftwaretesting.com/
- **Steps to repeat:**
  1. Send a GET request to `/products/search` with parameters: `q=hammer`, `by_category=<pliers-category-id>`, `page=1`
  2. Observe the response body
- **Expected:** The API should return 0 results, as there are no products that are both named "hammer" AND in the "Pliers" category. The `by_category` filter should be applied as an AND condition with the search query. (Source: Product Owner's answers - "Can search, category and price filters be combined? Yes, all of them apply together.")
- **Actual:** The API returns 6 results - all products matching "hammer" regardless of category. The `by_category` parameter is completely ignored by the `/products/search` endpoint. Note: The base `/products` endpoint DOES correctly apply both parameters when combined.
- **Evidence:** Automated test `tests/sc-06-combined-search-filter.spec.ts` reproduces this consistently. API response shows `total: 6` with 6 hammer products, none of which belong to the Pliers category.
- **Severity:** **High** - This is a functional contract violation that directly impacts shoppers using combined search + filter. The UI likely relies on this endpoint, meaning users who search for "hammer" while viewing the "Pliers" category will see irrelevant hammer products instead of the expected empty state. This also represents a documentation/implementation mismatch that could break any third-party API consumers.

---

## Additional Observations (Not Formal Defects)

During testing, the following informational findings were noted but are not classified as defects per the Product Owner's guidance:

1. **Price Slider Visual Cap (~$200) vs. Catalog Max ($1100):** The UI price slider cannot filter for items above ~$200, though the catalog contains items up to $1100 (e.g., Thor Hammer). This was not explicitly addressed by the Product Owner and is documented as a known limitation in the test plan.

2. **Out-of-Stock Items Displayed by Default:** Out-of-stock items (e.g., "Long Nose Pliers") appear in search results and category grids without a default toggle to hide them. The Product Owner did not specify behavior for this, so it is treated as informational.

3. **Sort Tie-Breaking:** When multiple products share the same price, their relative order appears stable in manual testing but is not guaranteed by the Product Owner. Documented as Assumption A3 in the test plan.

## Coverage Confidence

Testing covered the core search, filter, and sort functionality across both UI and API layers, with particular focus on the highest-ranked risks from the test plan. Two verified product defects were identified and documented.

**Not covered in this session:**
- Performance/load testing (explicitly excluded per live-site constraints)
- Cross-browser/mobile responsiveness (not decided for this release per PO)
- Authentication/session boundaries (out of scope for public features)
- Destructive security testing (excluded per live-site constraints)
- Basic security injection patterns (SC-05) - identified but not yet executed
- Price slider boundary testing (SC-03) - identified but not yet executed
- Sort stability testing (SC-07) - identified but not yet executed
