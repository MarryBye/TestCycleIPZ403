# Чернетка матеріалів звіту: Учасник 3 (Backend API QA Engineer)

## Розділ 2. Дослідження та тестування REST API

### 2.1 Ручне тестування CRUD-операцій `/pet`

Перевірки виконано у Swagger UI за адресою https://petstore.swagger.io/. Для основного CRUD-циклу використано тестовий ID `1797874491`. Перевірка пройшла 21 грудня 2026 року у Chromium на Windows.

| ID | Запит | Фактичний результат | Статус |
|---|---|---|---|
| [CHK-PET-01 (#27)](https://github.com/MarryBye/TestCycleIPZ403/issues/27) | `POST /pet`, валідний Pet з `id=1797874491`, `name=Manual CRUD validation 2026-12-21`, `photoUrls` як масив | HTTP 200, тіло відповіді містить передані поля Pet | Pass |
| [CHK-PET-02 (#28)](https://github.com/MarryBye/TestCycleIPZ403/issues/28) | `GET /pet/1797874491` | HTTP 200, повернуто створений Pet зі статусом `available` | Pass |
| [CHK-PET-03 (#29)](https://github.com/MarryBye/TestCycleIPZ403/issues/29) | `PUT /pet`, той самий ID, ім'я змінено на `Manual CRUD validation updated`, статус на `sold` | HTTP 200, тіло відповіді містить оновлене ім'я та статус | Pass |
| [CHK-PET-04 (#30)](https://github.com/MarryBye/TestCycleIPZ403/issues/30) | `DELETE /pet/1797874491`, потім `GET /pet/1797874491` | DELETE: HTTP 200; повторний GET: HTTP 404, `{"code":1,"type":"error","message":"Pet not found"}` | Pass |

Тестовий запис видалено після перевірки.

### 2.2 Негативні експерименти

Схема Swagger визначає `name` і `photoUrls` як обов'язкові поля Pet, а `petId` як ціле число.

| ID | Запит | Очікуваний результат | Фактичний результат | Висновок |
|---|---|---|---|---|
| [NEG-PET-01 (#32)](https://github.com/MarryBye/TestCycleIPZ403/issues/32) | `POST /pet`, `photoUrls` передано рядком `"not-an-array"` замість масиву | HTTP 400 з повідомленням про невалідне тіло | HTTP 500, `{"code":500,"type":"unknown","message":"something bad happened"}` | Fail. Серверна помилка замість контрольованої помилки валідації |
| [NEG-PET-02 (#33)](https://github.com/MarryBye/TestCycleIPZ403/issues/33) | `POST /pet`, поле `name` відсутнє | HTTP 400 через відсутнє обов'язкове поле | HTTP 200; відповідь прийняла Pet без `name` | Fail. Обов'язковість поля не перевіряється |
| [NEG-PET-03 (#34)](https://github.com/MarryBye/TestCycleIPZ403/issues/34) | `GET /pet/987654321` для неіснуючого ID | HTTP 404 | HTTP 404, `{"code":1,"type":"error","message":"Pet not found"}` | Pass. Код і повідомлення відповідають очікуванню |
| [NEG-PET-04 (#35)](https://github.com/MarryBye/TestCycleIPZ403/issues/35) | `GET /pet/not-a-number` | HTTP 400 для некоректного числового параметра | HTTP 404, тіло містить `NumberFormatException` | Fail. Повертається неправильний статус і внутрішня помилка перетворення |

Для NEG-PET-04 Swagger UI не відправляє нечисловий `petId` через клієнтську перевірку типу `integer`, тому фактичну відповідь сервера отримано прямим GET до API URL. Після негативного POST без `name` створений запис видалено через DELETE. Перевірка POST з некоректним типом `photoUrls` завершилася HTTP 500 і запису не створила. Негативні сценарії NEG-PET-01, NEG-PET-02 і NEG-PET-04 демонструють неузгоджене опрацювання помилкових вхідних даних та пов'язані з [BUG-API-01 (#36)](https://github.com/MarryBye/TestCycleIPZ403/issues/36). Скріншоти ручного CRUD-прогону додано до Issues #27–#30, негативних перевірок — до Issues #32–#36.

### 2.3 API баг-репорт

#### [BUG-API-01. POST `/pet` приймає запис без обов'язкового `name`](https://github.com/MarryBye/TestCycleIPZ403/issues/36)

- Severity: Major.
- Module: Backend API `/pet` (Swagger Petstore).
- Середовище: Swagger UI, Chromium, Windows; API `https://petstore.swagger.io/v2`.
- Пов'язані перевірки: NEG-PET-01 (#32), NEG-PET-02 (#33), NEG-PET-04 (#35).
- Очікуваний результат: запит з некоректним типом або без обов'язкового поля має відхилятися з HTTP 400; некоректний `petId` має повертати HTTP 400.
- Фактичний результат: невідповідний тип `photoUrls` дає HTTP 500, відсутній `name` приймається з HTTP 200, а нечисловий `petId` дає HTTP 404 з повідомленням `NumberFormatException`.
- Докази: скриншот відповіді POST /pet без `name` прикріплено в коментарі до Issue #36; скриншоти NEG-PET-01 і NEG-PET-02 додано відповідно до Issues #32 і #33.

### 2.4 API автотести `/pet`

Файл: `tests/api_pet.spec.js`, [Issue AUTOTEST-API-PET (#31)](https://github.com/MarryBye/TestCycleIPZ403/issues/31). Тести використовують Playwright `request` і `baseURL` з `playwright.config.js`. `PET_URL` доповнює `baseURL` суфіксом `/pet`, щоб запити йшли до `/v2/pet`.

1. Повний CRUD-цикл: генерується унікальний `id` та ім'я; перевіряються POST 200 і тіло відповіді, GET 200, PUT 200 з оновленими полями, повторний GET 200, DELETE 200 і фінальний GET 404. Якщо проміжна перевірка завершується помилкою, `finally` видаляє створений запис.
2. Фільтр і негативний пошук: `GET /pet/findByStatus?status=available` має повертати HTTP 200 та масив; окремий GET за унікальним неіснуючим ID має повертати HTTP 404 і `Pet not found`.

Основні запити та перевірки першого тесту:

```js
const createResponse = await request.post(PET_URL, { data: pet });
expect(createResponse.status()).toBe(200);
expect(await createResponse.json()).toMatchObject(pet);

const updateResponse = await request.put(PET_URL, { data: updatedPet });
expect(updateResponse.status()).toBe(200);
expect(await updateResponse.json()).toMatchObject(updatedPet);
```

Перевірки другого тесту:

```js
const statusResponse = await request.get(`${PET_URL}/findByStatus?status=available`);
expect(statusResponse.status()).toBe(200);
expect(Array.isArray(await statusResponse.json())).toBe(true);

const missingResponse = await request.get(`${PET_URL}/${uniquePetId()}`);
expect(missingResponse.status()).toBe(404);
expect(await missingResponse.json()).toMatchObject({ message: 'Pet not found' });
```

Команда локального запуску: `npx playwright test tests/api_pet.spec.js --project=chromium`. Результат: 2 passed. Повторний прогін `npx playwright test tests/api_pet.spec.js --project=chromium --repeat-each=3`: 6 passed. Node.js v26.15.0, браузерні тести виконано у проєкті `chromium`.

### 2.5 Синхронізація даних між запитом і Swagger UI

Тестовий Pet з `id=1797880222490` створено окремим REST-клієнтом: POST повернув HTTP 200. У Swagger UI запит `GET /pet/1797880222490` повернув HTTP 200 і той самий запис `Cross-client sync evidence`. Скріншот прикріплено до коментаря в [Issue AUTOTEST-API-PET (#31)](https://github.com/MarryBye/TestCycleIPZ403/issues/31#issuecomment-7923604533). Після перевірки контрольний GET повернув HTTP 404; під час спроби очищення DELETE також повернув HTTP 404, тобто запис уже був відсутній.

DELETE не вимикався в постійному коді та не потрапляє до PR. Локальний запуск `npx playwright test tests/api_pet.spec.js --project=chromium` завершився успішно: 2 passed. Повторний запуск з `--repeat-each=3` також пройшов: 6 passed. Node.js v26.15.0; тести виконано у проєкті `chromium`.

## Посилання на Issues і Pull Request

- CHK-PET-01..04: #27, #28, #29, #30.
- NEG-PET-01..04: #32, #33, #34, #35.
- AUTOTEST-API-PET: #31.
- BUG-API-01: #36.
- Pull Request: [#37](https://github.com/MarryBye/TestCycleIPZ403/pull/37), рев'юер MarryBye (Віктор); CI `Playwright (chromium)` пройшов успішно.
