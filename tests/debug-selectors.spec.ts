import { test } from '@playwright/test';

test('debug: find search input', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com/');
  await page.waitForSelector('.card-footer', { timeout: 10000 });

  // Find all input elements and their attributes
  const inputs = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('input, [role="searchbox"], [placeholder*="earch"]')).map(el => ({
      tag: el.tagName,
      type: el.getAttribute('type'),
      id: el.id,
      class: el.className,
      placeholder: el.getAttribute('placeholder'),
      ariaLabel: el.getAttribute('aria-label'),
      name: el.getAttribute('name')
    }));
  });

  console.log('All inputs found:', JSON.stringify(inputs, null, 2));

  // Also check for form elements
  const forms = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('form')).map(el => ({
      action: el.getAttribute('action'),
      class: el.className,
      id: el.id
    }));
  });
  console.log('Forms found:', forms);

  await page.screenshot({ path: 'debug-search-input.png', fullPage: false });
});
