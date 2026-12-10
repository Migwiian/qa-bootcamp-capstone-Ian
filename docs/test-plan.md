# Test Plan: Toolshop Release 2.4 (Product Search, Filter, and Sort)

## 1. In Scope (Prioritized by Risk)
| Priority | Area | Test Focus |
| :--- | :--- | :--- |
| **P0** | **Core Functionality** | Search (`q`), filter (`by_category`, `between`), sort (`sort`) via UI and API. |
| **P0** | **Risk #1: Price Slider Cap** | Verify UI slider limitation vs. API catalog data (items >$200). |
| **P0** | **Risk #3: API/UI Mismatch** | Verify combined search+filter returns strict intersection (not union). |
| **P1** | **Risk #5: Empty State** | Verify UI shows “No results found” + clear filters action (not a blank screen). |
| **P1** | **Basic Security Sanity** | Read-only injection patterns (`<script>alert(1)</script>`, `' OR '1'='1`). Verify UI escapes output; API returns 4xx client errors (not 5xx server errors or data exposure). |

## 2. Out of Scope (Justified)
| Exclusion | Reason |
| :--- | :--- |
| **Aggressive Load/Stress Testing** | Live production site; risk of disrupting real shoppers or triggering rate limits. |
| **Destructive Security Testing** | No `DROP TABLE`, brute force, or DoS patterns permitted on live environment. |
| **Artificial Pagination Shifts** | No admin/write access to live API to simulate catalog updates between page fetches. |
| **Cross-Browser/Mobile Matrix** | Brief implies standard modern desktop browser (Chrome). Visual regression across devices is excluded. |
| **Authentication/Session Boundaries** | Search/filter/sort are public features. We verify they are publicly accessible (no login required), but session expiry and role-based access testing are excluded. |

## 3. Documented Assumptions & Verified Facts
| # | Unclear Point | Status & Working Assumption |
| :--- | :--- | :--- |
| **A1** | Empty Search Results | **VERIFIED (PO):** UI shows a clear message, never a blank page. |
| **A2** | Out-of-Stock Items | **ASSUMPTION:** Included by default, labeled “Out of stock” on product card. |
| **A3** | Sort Tie-Breaking | **ASSUMPTION (PO Deferred):** Stable secondary sort (e.g., Product ID ascending) for duplicate prices/names. |
| **A4** | Live Pagination | **ASSUMPTION:** Offset pagination is used. Natural catalog shifts during testing are documented as informational findings, not defects. |
| **A5** | Test Environment | **ASSUMPTION:** Live production UI + public API only; no staging environment is available. |

## 4. Risks
| # | Risk | Likelihood | Impact | Test Idea |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Price Slider Cap vs. Catalog Max** | High | High | Drag UI slider to max. Assert UI caps at ~$200. Query API unfiltered for items >$200. Verify count >0. |
| **2** | **Search Query Injection (Live Site)** | Low | High | Input safe patterns (`' OR '1'='1`, `<script>alert(1)</script>`) into live search. Verify UI safely escapes output and API returns safe error (`400`/`422`) or empty set. |
| **3** | **API/UI Parameter Mismatch** | Medium | High | Search "hammer" + filter Category="Pliers". Verify result count = strict intersection (0 items), not union. |
| **4** | **Live Pagination Shifts** | High | Medium | Fetch Page 1 (note last item). Fetch Page 2. Check for duplicates or skipped items. (Natural state only). |
| **5** | **"No Empty State" Defect** | High | Medium | Search "xyz123". Defect if UI shows blank grid without "No results found" message or clear filters action. |
| **6** | **Out-of-Stock Visibility** | Medium | Medium | Filter category with known out-of-stock items. Verify "Out of stock" label is prominent (pending PO decision). |
| **7** | **Sort Tie-Breaking Instability** | Low | Low | Sort by Price (Low→High). Identify duplicate price points. Refresh page. Defect if relative order changes. |

## 5. Scenarios
| ID | Scenario | Steps | Expected Result | Source | Type | Automate? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **SC-01** | **Positive:** Search by product name | 1. Enter "hammer" in search box.<br>2. Submit.<br>3. Observe UI.<br>4. Verify API `GET /products/search?q=hammer`. | All returned items contain "hammer" in name. UI count matches API `total`. | Brief | UI & API | Yes |
| **SC-02** | **Positive:** Filter by category | 1. Select "Pliers" category.<br>2. Observe UI.<br>3. Verify API `GET /products?by_category=<id>`. | All items belong to "Pliers" category. | Brief | UI & API | Yes |
| **SC-03** | **Boundary:** Price slider vs. catalog max | 1. Drag UI slider to max.<br>2. Note slider cap value.<br>3. Call API `GET /products?sort=price,desc&page=1`. | **UI Limitation:** Slider caps at ~$200.<br>**Data Integrity:** API returns items >$200 (e.g., Thor Hammer $1100). PO confirmed boundaries are inclusive. | Brief + Exploration + PO | UI & API | Yes |
| **SC-04** | **Negative:** Zero results (Empty State) | 1. Enter "xyz123nonexistent".<br>2. Submit.<br>3. Observe UI. | UI displays "No results found" + "Clear filters" action. Not a blank grid. | **Product Owner's answers** | UI | Yes |
| **SC-05** | **Negative:** Basic Security Injection | 1. Enter `<script>alert(1)</script>`.<br>2. Submit.<br>3. Inspect DOM.<br>4. Check API response. | **UI:** Input rendered as text (`&lt;script&gt;`), not executed. PO confirmed special chars must not break page.<br>**API:** Returns 400/422 or empty set. | Assumption + PO | UI & API | Yes |
| **SC-06** | **Boundary:** Combined Search + Filter | 1. Enter "hammer".<br>2. Select "Pliers" category.<br>3. Observe results.<br>4. Verify API `GET /products/search?q=hammer&by_category=<id>`. | 0 results (strict intersection). PO confirmed all filters apply together. *Note endpoint used.* | **PO** + API Docs | UI & API | Yes |
| **SC-07** | **Edge Case:** Sort stability (Ties) | 1. Sort by Price (Low→High).<br>2. Identify duplicate price point.<br>3. Refresh page.<br>4. Verify order. | Relative order of duplicate-price items is stable. *Manual only:* Requires deterministic seed data for automation. | A3 | UI | No |

## 6. Test Data and Environment
- **Environment:** Live production site (`https://practicesoftwaretesting.com/`) and live API (`https://api.practicesoftwaretesting.com/`). Browser: Latest Chrome (Desktop).
- **Test Data Strategy:** Because the live catalog changes during the week, we will **never hard-code a product count or a product ID**. 
  - We will use known, stable **Category IDs** (e.g., Pliers: `01M9CX2KTJ5WAVT37JHBKPK5JC`). We will verify these IDs via `GET /categories` before the test run.
  - Assertions will rely on **relative properties** (e.g., "all returned items contain the query term", "price is within the requested range") rather than exact counts.
- **Rate Limiting & Performance Safeguard:** Automation scripts will include a 500ms delay between API calls to respect live site thresholds. We will also include a lightweight, non-blocking check to ensure API response time is <2000ms, satisfying the PO's definition of "quick" without performing aggressive load testing.

## 7. Release Criteria
- **SHIP:** All P0 scenarios pass. Core search, filter, and sort work as documented. No High/Critical defects.
- **SHIP WITH KNOWN RISKS:** P1 UX issues present but documented (e.g., slider cap is a known limitation, generic empty state message), but core functionality is stable, secure, and accurate.
- **HOLD if any of the following occur:**
  1. XSS payload executes in UI (SC-05).
  2. API returns 5xx errors for >5% of requests during the test run.
  3. Combined search+filter returns non-intersection results in 3 consecutive runs (SC-06).

## 8. Test Execution Log (Template)
| Date | Scenario ID | Tester | Result (Pass/Fail/Blocked) | Notes / Defect ID |
| :--- | :--- | :--- | :--- | :--- |
| YYYY-MM-DD | SC-04 | [Name] | Fail (Expected) | Known defect: blank screen instead of clear message. Marked with `test.fail()`. |
| YYYY-MM-DD | SC-06 | [Name] | | |
