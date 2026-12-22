// API-автотести /store для Swagger Petstore (Учасник 4, Performance & Analytics QA).
// Покривають ручні перевірки CHK-STORE-01 (життєвий цикл замовлення)
// і CHK-STORE-02 (GET /store/inventory).
//
// baseURL у playwright.config.js дорівнює https://petstore.swagger.io/v2 (без кінцевого слеша).
// Відносний шлях на кшталт '/store/order' розв'язується через new URL() у
// https://petstore.swagger.io/store/order, і сегмент /v2 губиться. Тому повний URL
// будуємо з фікстури baseURL: `${baseURL}/store/order`.
const { test, expect } = require('@playwright/test');

const JSON_HEADERS = { accept: 'application/json' };

// Спільний сервер Petstore інколи віддає щойно створений запис не одразу,
// тому кроки, що залежать від попереднього запису, повторюємо до 15 с.
const RETRY = { timeout: 15_000, intervals: [500, 1_000, 2_000] };

// Унікальний id замовлення: мітка часу в мс * 1000 + випадкове число (у межах Number.MAX_SAFE_INTEGER).
function uniqueOrderId() {
  return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

test.describe('API /store', () => {
  const createdOrderIds = [];

  // Очищення: видаляємо замовлення, якщо тест упав до кроку DELETE.
  test.afterEach(async ({ request, baseURL }) => {
    while (createdOrderIds.length > 0) {
      const id = createdOrderIds.pop();
      await request.delete(`${baseURL}/store/order/${id}`, { headers: JSON_HEADERS }).catch(() => {});
    }
  });

  test('CHK-STORE-01: життєвий цикл замовлення POST -> GET -> DELETE', async ({ request, baseURL }) => {
    const order = {
      id: uniqueOrderId(),
      petId: uniqueOrderId(),
      quantity: 2,
      shipDate: new Date().toISOString(),
      status: 'placed',
      complete: false,
    };
    const orderUrl = `${baseURL}/store/order/${order.id}`;

    // 1. POST /store/order: створення замовлення.
    const createResponse = await request.post(`${baseURL}/store/order`, {
      headers: JSON_HEADERS,
      data: order,
    });
    expect(createResponse.status()).toBe(200);
    createdOrderIds.push(order.id);

    const created = await createResponse.json();
    expect(created).toMatchObject({
      id: order.id,
      petId: order.petId,
      quantity: order.quantity,
      status: order.status,
      complete: order.complete,
    });
    // Сервер повертає дату у форматі +00:00, тому порівнюємо момент часу.
    expect(Date.parse(created.shipDate)).toBe(Date.parse(order.shipDate));

    // 2. GET /store/order/{orderId}: замовлення знаходиться і дані збігаються з відповіддю POST.
    await expect(async () => {
      const getResponse = await request.get(orderUrl, { headers: JSON_HEADERS });
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(created);
    }).toPass(RETRY);

    // 3. DELETE /store/order/{orderId}: видалення, сервер повертає id у полі message.
    await expect(async () => {
      const deleteResponse = await request.delete(orderUrl, { headers: JSON_HEADERS });
      expect(deleteResponse.status()).toBe(200);
      expect(await deleteResponse.json()).toMatchObject({ code: 200, message: String(order.id) });
    }).toPass(RETRY);
    createdOrderIds.splice(createdOrderIds.indexOf(order.id), 1);

    // 4. Повторний GET: замовлення більше не існує (404 Order not found).
    await expect(async () => {
      const afterDelete = await request.get(orderUrl, { headers: JSON_HEADERS });
      expect(afterDelete.status()).toBe(404);
      expect(await afterDelete.json()).toMatchObject({ type: 'error', message: 'Order not found' });
    }).toPass(RETRY);
  });

  test('CHK-STORE-02: GET /store/inventory повертає 200 і JSON-об\'єкт з числовими значеннями', async ({ request, baseURL }) => {
    const response = await request.get(`${baseURL}/store/inventory`, { headers: JSON_HEADERS });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const inventory = await response.json();
    // Відповідь має бути об'єктом-мапою "статус -> кількість", а не масивом чи null.
    expect(inventory).not.toBeNull();
    expect(typeof inventory).toBe('object');
    expect(Array.isArray(inventory)).toBe(false);

    // Набір ключів на спільному сервері змінюється, тому перевіряємо структуру, а не конкретні статуси.
    const entries = Object.entries(inventory);
    expect(entries.length).toBeGreaterThan(0);
    for (const [status, quantity] of entries) {
      expect(typeof status).toBe('string');
      expect(Number.isInteger(quantity), `кількість для статусу "${status}" має бути цілим числом`).toBe(true);
      expect(quantity, `кількість для статусу "${status}" не може бути від'ємною`).toBeGreaterThanOrEqual(0);
    }
  });
});
