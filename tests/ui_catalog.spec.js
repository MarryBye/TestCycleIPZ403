const { test, expect } = require('@playwright/test');

const productTitles = '.ec_product_title_type1';

test.beforeEach(async ({ page }) => {
  await page.goto('https://academybugs.com/find-bugs/');
  const functionalCookies = page.getByText('Functional only', { exact: true });
  if (await functionalCookies.isVisible()) {
    await functionalCookies.click();
  }
});

test('TC-05: sorts catalog products by title A-Z', async ({ page }) => {
  const sorting = page.getByRole('combobox');
  await sorting.selectOption({ label: 'Title A-Z' });
  await expect(page).toHaveURL(/[?&]filternum=3(?:&|$)/);
  await expect(sorting.locator('option:checked')).toHaveText('Title A-Z');

  const titles = page.locator(productTitles);
  await expect(titles.first()).toHaveText('Black Over-the-shoulder Handbag');
  await expect(titles.last()).toHaveText('White Underground Tshirt');
  const names = await titles.allTextContents();
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')));
});

test('TC-07: product search returns Blue Hoodie for Hoodie', async ({ page }) => {
  await page.getByRole('link', { name: 'Blue Hoodie', exact: true }).click();

  await page.locator('input[name="ec_search"]').fill('Hoodie');
  await page.getByRole('button', { name: 'Search', exact: true }).click();

  await expect(page).toHaveURL(/[?&]ec_search=Hoodie(?:&|$)/);
  await expect(page.locator(productTitles)).toHaveText(['Blue Hoodie']);
});