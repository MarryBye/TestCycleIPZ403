const { test, expect } = require('@playwright/test');

const CATALOG_URL = 'https://academybugs.com/find-bugs/';
const CART_URL = 'https://academybugs.com/my-cart/';

async function openCatalog(page) {
  await page.goto(CATALOG_URL);
  const acceptCookies = page.locator('a.cc-btn.cc-allow');
  if (await acceptCookies.isVisible().catch(() => false)) {
    await acceptCookies.click();
  }
}

test('TC-01: перехід у картку товару DNK Yellow Shoes', async ({ page }) => {
  await openCatalog(page);

  const dnkCard = page.locator('#ec_product_li_4481370');
  await expect(dnkCard).toBeVisible();
  await expect(dnkCard).toContainText('DNK Yellow Shoes');

  await dnkCard.locator('a.ec_image_link_cover').first().click();

  await expect(page).toHaveURL(/\/store\/dnk-yellow-shoes\/?$/);
  await expect(page.locator('.ec_details_title').first()).toHaveText('DNK Yellow Shoes');
  await expect(page.locator('.ec_details_price').first()).toContainText('$45.00');
});

test('TC-03: додавання товару Blue Tshirt у кошик', async ({ page }) => {
  await openCatalog(page);

  const blueCard = page.locator('#ec_product_li_3481370');
  await expect(blueCard).toBeVisible();

  await blueCard.getByRole('link', { name: /add to cart/i }).click();
  const addedPopup = page.locator('.ec_product_added_to_cart');
  await expect(addedPopup).toBeVisible();
  await expect(addedPopup).toContainText('Product successfully added to your cart.');

  await page.goto(CART_URL);
  await expect(page).toHaveURL(/\/my-cart\/?$/);

  const cartRow = page.locator('tr.ec_cartitem_row').filter({ hasText: 'Blue Tshirt' });
  await expect(cartRow).toHaveCount(1);
  await expect(cartRow).toBeVisible();
  await expect(cartRow.locator('.ec_cartitem_title')).toHaveText('Blue Tshirt');
  await expect(cartRow.locator('.ec_cartitem_price')).toContainText('$79.92');
  await expect(cartRow.locator('input.ec_quantity')).toHaveValue('1');
});
