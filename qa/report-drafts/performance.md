# Внесок учасника 4: API /store і навантажувальне тестування

Роль: Performance & Analytics QA Engineer. Sprint 1. Модулі: Backend API `/store` (Swagger Petstore) і Performance (Artillery).
Гілка: `feat/mykyta-api-store`. Рев'юер PR: Учасник 2 (Frontend).

Середовище ручних перевірок: Swagger UI <https://petstore.swagger.io/> (Swagger Petstore 1.0.9, OAS 2.0), базова адреса API `https://petstore.swagger.io/v2`, сервер відповідей `Jetty(9.4.58.v20250814)`. Браузер: Chromium 156.0.8078.129 (вбудований браузер Claude desktop), macOS 26.7.3. Дата і час перевірок: 20.12.2026, 21:16-21:19 GMT (за заголовком `date` відповідей сервера).

## 1. Ручні перевірки /store у Swagger UI

### CHK-STORE-01. Життєвий цикл замовлення POST /store/order -> GET -> DELETE

Мета: перевірити створення, отримання та видалення замовлення, статуси відповідей і збіг даних.

Під час першого прогону з унікальним `id` 4034201 Swagger UI не дав виконати `GET /store/order/4034201`: специфікація OpenAPI обмежує параметр `orderId` для GET діапазоном 1-10, і інтерфейс показує помилку валідації ще до надсилання запиту. Тому повний цикл повторено з `id` 7. Перед створенням перевірено, що замовлення 7 на сервері немає (GET повернув 404).

Таблиця 1 - Результати CHK-STORE-01

| Крок | Запит | Очікуваний результат | Фактичний результат | Статус | Доказ |
|---|---|---|---|---|---|
| 1 | `POST /store/order`, тіло `{"id": 4034201, "petId": 4034201, "quantity": 2, "shipDate": "2026-12-20T21:15:00.000Z", "status": "placed", "complete": false}` | 200, у відповіді ті самі дані | 200, дані збігаються; `shipDate` повернуто у форматі `2026-12-20T21:15:00.000+00:00` | Pass | [скріншот](performance-evidence/chk-store-01-post-4034201.jpg) |
| 2 | `GET /store/order/4034201` у Swagger UI | 200, дані замовлення | Запит не надіслано: «For 'orderId': Value must be less than or equal to 10.» | Обмеження UI | [скріншот](performance-evidence/chk-store-01-get-validation.jpg) |
| 3 | `DELETE /store/order/4034201` | 200 | 200, `{"code": 200, "type": "unknown", "message": "4034201"}`; Swagger UI позначає код 200 як Undocumented | Pass | [скріншот](performance-evidence/chk-store-01-delete-4034201.jpg) |
| 4 | `POST /store/order`, те саме тіло з `"id": 7` | 200, у відповіді ті самі дані | 200, `id` 7, `petId` 4034201, `quantity` 2, `status` placed, `complete` false | Pass | [скріншот](performance-evidence/chk-store-01-post-7.jpg) |
| 5 | `GET /store/order/7` | 200, дані збігаються з кроком 4 | 200, дані збігаються | Pass | [скріншот](performance-evidence/chk-store-01-get-7.jpg) |
| 6 | `DELETE /store/order/7` | 200 | 200, `{"code": 200, "type": "unknown", "message": "7"}` | Pass | [скріншот](performance-evidence/chk-store-01-delete-7.jpg) |
| 7 | Повторний `GET /store/order/7` | 404, замовлення не знайдено | 404, `{"code": 1, "type": "error", "message": "Order not found"}` | Pass | [скріншот](performance-evidence/chk-store-01-get-after-delete-7.jpg) |

Підсумок CHK-STORE-01: Pass. Сервер коректно створює, повертає і видаляє замовлення.

Зауваження до документації API (не впливають на результат перевірки, баг-репорти не створювалися):

- для `GET /store/order/{orderId}` специфікація задає `maximum: 10`, через що Swagger UI блокує запити до замовлень з більшим `id`, хоча сервер їх обробляє (це підтверджує автотест з унікальним `id`);
- для `DELETE /store/order/{orderId}` у специфікації описано лише відповіді 400 і 404, фактична успішна відповідь 200 не задокументована.

### CHK-STORE-02. GET /store/inventory

Мета: перевірити, що запит повертає статус 200 і JSON-об'єкт виду «статус -> кількість».

Таблиця 2 - Результати CHK-STORE-02

| Крок | Запит | Очікуваний результат | Фактичний результат | Статус | Доказ |
|---|---|---|---|---|---|
| 1 | `GET /store/inventory`, заголовок `accept: application/json` | 200, `content-type: application/json`, тіло - об'єкт з цілими невід'ємними значеннями | 200, `application/json`, об'єкт з 11 ключами, усі значення цілі: `sold` 144, `SOLD` 1, `Vacinado` 1, `string` 589, `d` 1, `available, sold` 1, `pending` 43, `available` 196, `not available` 2, `avalible` 1, `availabl` 1 | Pass | [скріншот](performance-evidence/chk-store-02-inventory.jpg) |

Підсумок CHK-STORE-02: Pass.

Спостереження: окрім стандартних статусів `available`, `pending`, `sold` інвентар містить довільні значення (`string`, `SOLD`, `avalible` тощо). Сервер агрегує статуси, які інші користувачі спільного стенда записали через `/pet`, тому набір ключів змінюється з часом. Автотест через це перевіряє структуру відповіді, а не конкретні ключі.

## 2. API-автотести tests/api_store.spec.js

Файл [tests/api_store.spec.js](../../tests/api_store.spec.js) містить 2 API-тести на базі фікстури `request` Playwright. Обидва тести автоматизують Pass-кейси ручних перевірок.

- `CHK-STORE-01: життєвий цикл замовлення POST -> GET -> DELETE`. Тест генерує унікальні `id` і `petId` з мітки часу, створює замовлення, перевіряє статус 200 і поля відповіді, отримує замовлення через GET і порівнює його з відповіддю POST, видаляє замовлення (200, `message` дорівнює `id`) і перевіряє, що повторний GET повертає 404 `Order not found`.
- `CHK-STORE-02: GET /store/inventory повертає 200 і JSON-об'єкт з числовими значеннями`. Тест перевіряє статус 200, заголовок `content-type: application/json`, що тіло є об'єктом (не масивом і не `null`), містить хоча б один ключ і всі значення є цілими невід'ємними числами.

Технічні рішення:

- `baseURL` у `playwright.config.js` дорівнює `https://petstore.swagger.io/v2` без кінцевого слеша. Відносний шлях `'/store/order'` Playwright розв'язує через `new URL()` у `https://petstore.swagger.io/store/order` (сегмент `/v2` губиться, сервер повертає 404). Тому URL будується з фікстури `baseURL`: `` `${baseURL}/store/order` ``. Конфігурацію не змінено.
- Спільний сервер Petstore може віддавати щойно створений запис із затримкою, тому кроки GET, DELETE і повторний GET обгорнуто в `expect(...).toPass()` з тайм-аутом 15 с.
- Очищення даних: `id` створеного замовлення запам'ятовується, а `test.afterEach` видаляє його, якщо тест упав до кроку DELETE.

Результати локального запуску (macOS 26.7.3, Node.js 26.13.1, Playwright 1.66.1):

- `npx playwright test tests/api_store.spec.js --project=chromium`: 2 passed (1.8 с);
- перевірка стабільності `--repeat-each=5`: 10 passed (8.8 с).

Лістинг 1 - tests/api_store.spec.js

```javascript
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
```

## 3. SLA продуктивності

Критерії з ТЗ для `GET /store/inventory`:

- 95-й перцентиль часу відгуку (p95) не більше 500 мс;
- відсоток помилок менше 1 %.

p95 означає, що 95 % запитів отримали відповідь не повільніше за цей час. На відміну від середнього значення, p95 показує досвід майже всіх користувачів і не маскує повільні відповіді, тому саме його обрано критерієм SLA. Помилкою вважається запит, що завершився мережевою помилкою (зокрема `errors.ETIMEDOUT` після 10 с очікування) або відповіддю, відмінною від 200 з JSON.

Обидва критерії закладено в `load-test.yml` через вбудований плагін `ensure`: після прогону Artillery виводить блок Checks і завершується з ненульовим кодом, якщо SLA порушено.

## 4. Сценарій навантаження load-test.yml

Файл [load-test.yml](../../load-test.yml) навантажує `GET /store/inventory`. Режими винесено в окремі середовища Artillery (`environments`), щоб метрики Warm-up і Stress збиралися окремими прогонами і не змішувалися.

| Картка | Середовище | Навантаження | Очікувана кількість запитів |
|---|---|---|---|
| LOAD-WARMUP | `warmup` | 5 RPS протягом 10 с (`arrivalRate: 5`, `duration: 10`) | 50 |
| LOAD-STRESS | `stress` | 50 RPS протягом 20 с (`arrivalRate: 50`, `duration: 20`) | 1000 |

Інші налаштування: `http.timeout: 10` (запит без відповіді довше 10 с фіксується як `errors.ETIMEDOUT`); плагін `expect` перевіряє статус 200 і JSON у кожній відповіді та рахує невідповідності як помилки; плагін `ensure` перевіряє `http.response_time.p95 <= 500` і `maxErrorRate: 0.99` (помилок строго менше 1 %).

Конфігурацію перевірено валідатором сценаріїв Artillery 2.0.34 без запуску навантаження: помилок немає, адреса запиту `https://petstore.swagger.io/v2/store/inventory`. Artillery встановлено як devDependency (`npm install -D artillery`); інші залежності і скрипти `package.json` не змінювалися.

Лістинг 2 - load-test.yml

```yaml
# Сценарій навантажувального тестування Artillery для GET /store/inventory (Swagger Petstore).
# Власник: Учасник 4 - Performance & Analytics QA Engineer.
#
# Режими задано як окремі середовища, щоб метрики Warm-up і Stress не змішувалися:
#   npx artillery run --environment warmup load-test.yml   # LOAD-WARMUP: 5 RPS / 10 с, 50 запитів
#   npx artillery run --environment stress load-test.yml   # LOAD-STRESS: 50 RPS / 20 с, 1000 запитів
#
# SLA з ТЗ: p95 <= 500 мс, відсоток помилок < 1 %.
# Звіти Artillery (report.json, artillery-report/) у репозиторій не комітяться.
# Прогони виконуються у Sprint 2. Artillery 2.x потребує Node.js >= 22.18.

config:
  target: "https://petstore.swagger.io/v2"
  http:
    # Запит без відповіді довше 10 с завершується помилкою errors.ETIMEDOUT.
    timeout: 10
  plugins:
    # Кожна відповідь має бути 200 і JSON; інші відповіді рахуються як помилки віртуального користувача.
    expect:
      outputFormat: silent
      reportFailuresAsErrors: true
    # Автоматична перевірка SLA після прогону (ненульовий код виходу при порушенні).
    ensure:
      thresholds:
        - http.response_time.p95: 500
      # (created - completed) / created * 100 <= 0.99, тобто помилок строго менше 1 %.
      maxErrorRate: 0.99
  environments:
    warmup:
      phases:
        - name: "LOAD-WARMUP: 5 RPS / 10 s (50 requests)"
          duration: 10
          arrivalRate: 5
    stress:
      phases:
        - name: "LOAD-STRESS: 50 RPS / 20 s (1000 requests)"
          duration: 20
          arrivalRate: 50

scenarios:
  - name: "GET /store/inventory"
    flow:
      - get:
          url: "/store/inventory"
          headers:
            accept: "application/json"
          expect:
            - statusCode: 200
            - contentType: json
```

## 5. План навантажувальних прогонів (Sprint 2)

1. Дочекатися merge PR з `/store`-тестами в `main` (залежність за пайплайном команди).
2. Запустити прогони локально (Artillery 2.x потребує Node.js 22.18 або новіше):
   - `npx artillery run --environment warmup --output artillery-report/warmup.json load-test.yml`;
   - `npx artillery run --environment stress --output artillery-report/stress.json load-test.yml`.
3. Зберегти скріншоти консольного підсумку Artillery (Summary report і блок Checks) для кожного прогону. JSON-звіти лишаються локально в `artillery-report/` (каталог у `.gitignore`), у репозиторій не комітяться.
4. Заповнити таблицю 3 фактичними метриками і висновком щодо SLA, додати результати в картки LOAD-WARMUP і LOAD-STRESS.
5. Якщо під Stress буде зафіксовано деградацію часу відгуку понад SLA або `errors.ETIMEDOUT`, оформити BUG-PERF-01 через форму Bug Report з реальними цифрами і скріншотами.
6. Використати метрики для віджетів 3 і 4 QA-дашборду.

## 6. Шаблон таблиці метрик

Таблиця 3 - Метрики навантажувальних прогонів GET /store/inventory (заповнюється після реальних прогонів у Sprint 2)

| Метрика (показник Artillery) | LOAD-WARMUP, 5 RPS / 10 с | LOAD-STRESS, 50 RPS / 20 с |
|---|---|---|
| Заплановано запитів | 50 | 1000 |
| Надіслано запитів (`http.requests`) | TODO | TODO |
| Відповідей 200 (`http.codes.200`) | TODO | TODO |
| Помилок усього (`vusers.failed`) | TODO | TODO |
| З них `errors.ETIMEDOUT` | TODO | TODO |
| Відсоток помилок, % | TODO | TODO |
| Фактичний RPS (`http.request_rate`) | TODO | TODO |
| min, мс | TODO | TODO |
| median, мс | TODO | TODO |
| mean, мс | TODO | TODO |
| p95, мс | TODO | TODO |
| max, мс | TODO | TODO |
| p95 <= 500 мс | TODO | TODO |
| Помилок < 1 % | TODO | TODO |
| Висновок щодо SLA | TODO | TODO |

## 7. Посилання

| Артефакт | Посилання GitHub |
|---|---|
| CHK-STORE-01, CHK-STORE-02 | [CHK-STORE-01](https://github.com/MarryBye/TestCycleIPZ403/issues/21), [CHK-STORE-02](https://github.com/MarryBye/TestCycleIPZ403/issues/22) |
| AUTOTEST-API-STORE | [AUTOTEST-API-STORE](https://github.com/MarryBye/TestCycleIPZ403/issues/23) |
| LOAD-WARMUP, LOAD-STRESS (Sprint 2) | [LOAD-WARMUP](https://github.com/MarryBye/TestCycleIPZ403/issues/24), [LOAD-STRESS](https://github.com/MarryBye/TestCycleIPZ403/issues/25) |
| Pull Request та CI | [PR #26](https://github.com/MarryBye/TestCycleIPZ403/pull/26), перевірка Playwright (chromium) у вкладці Checks PR |
