# QA Bootcamp Week 2 Starter

This is the starting point for Week 2 of the QA bootcamp. During the week you will use it to practise:

- TypeScript
- Playwright (UI testing)
- Postman (API testing)
- The Toolshop REST API

There are no tests in this repo. You will write them during the week.

## Prerequisites

Install these before you start:

- [Node.js](https://nodejs.org/) (the current LTS version)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)

## Setup

Run these steps in order from a terminal.

1. Clone the repo and open the folder:

   ```bash
   git clone <repo-url>
   cd qa-bootcamp-week2-starter
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Install the Chromium browser for Playwright:

   ```bash
   npx playwright install chromium
   ```

4. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   `.env` already contains the Toolshop website URL (`TOOLSHOP_URL`) and the Toolshop API URL (`TOOLSHOP_API_URL`). Only change them if your trainer gives you different URLs.

5. Check that your setup works:

   ```bash
   npm run check
   ```

   This sends a GET request to the Toolshop API's `/products` endpoint (no login needed). If everything is set up correctly, it prints your Node version, the HTTP status (200), the number of products, and a last line that says `PASS`.

> **Warning:** never commit `.env`. It is where your own settings and, later in the course, your secrets (keys, tokens, passwords) live. It is listed in `.gitignore` so Git ignores it. Do not remove it from there.

## Folders

| Folder     | What it is for |
|------------|----------------|
| `tests/`   | Your Playwright tests. It is empty for now; you will add tests during the week. |
| `scripts/` | Helper scripts. `check.ts` checks your setup and is run by `npm run check`. |

## Scripts

- `npm run check`: checks your `.env` and that you can reach the Toolshop API.
- `npm test`: runs the Playwright tests in `tests/`.
## How to Run the Tests
1. `npm ci`
2. `npx playwright install chromium`
3. `npx playwright test`

## What the Suite Covers
This suite automates the core search, filter, and sort functionality for Toolshop Release 2.4.
- **Automated UI Tests:** Search by name (SC-01), Empty state handling (SC-04).
- **Automated API Tests:** Category filtering (SC-02), Combined search + filter intersection (SC-06).
- **Smoke Test:** Homepage load verification.

## What the Suite Does Not Cover
- Performance/Load testing (excluded per live-site constraints).
- Cross-browser/mobile responsiveness (not decided for this release).
- Destructive security testing (excluded per live-site constraints).
- Manual scenarios not yet automated: Price slider boundary (SC-03), Security injection (SC-05), Sort stability (SC-07).

## Known Defects (Expected Failures)
The following tests are marked with `test.fail()` because they document verified product bugs:
- **SC-04 (UI):** The live site displays a blank grid instead of a "No results found" message for zero-result searches.
- **SC-06 (API):** The `/products/search` endpoint ignores the `by_category` parameter, returning non-intersection results.
