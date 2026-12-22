# Матриця трасування

Матриця зв'язує Use Case, Test Case, автотести та баг-репорти наскрізним зв'язком
`Use Case → Test Case → Автотест / Bug Report`.

| Use Case | Test Case | Потік | Статус ручного прогону | Автотест | Bug Report |
|---|---|---|---|---|---|
| US-01 (#1) | TC-01 (#5) | Happy path | Pass | `tests/ui_cart.spec.js` (#9) | — |
| US-01 (#1) | TC-02 (#6) | Alternative flow | Fail | — | BUG-UI-01 (#3) |
| US-02 (#2) | TC-03 (#7) | Happy path | Pass | `tests/ui_cart.spec.js` (#9) | — |
| US-02 (#2) | TC-04 (#8) | Alternative flow | Fail | — | BUG-UI-02 (#4) |
| [US-03](https://github.com/MarryBye/TestCycleIPZ403/issues/11) | [TC-05](https://github.com/MarryBye/TestCycleIPZ403/issues/13) | Happy path: сортування за назвою A–Z | Pass | [TC-05](../tests/ui_catalog.spec.js#L13) | - |
| [US-03](https://github.com/MarryBye/TestCycleIPZ403/issues/11) | [TC-06](https://github.com/MarryBye/TestCycleIPZ403/issues/14) | Alternative flow: View 10 після сортування | Fail | - | [BUG-UI-03](https://github.com/MarryBye/TestCycleIPZ403/issues/19) |
| [US-04](https://github.com/MarryBye/TestCycleIPZ403/issues/12) | [TC-07](https://github.com/MarryBye/TestCycleIPZ403/issues/15) | Happy path: пошук Hoodie | Pass | [TC-07](../tests/ui_catalog.spec.js#L26) | - |
| [US-04](https://github.com/MarryBye/TestCycleIPZ403/issues/12) | [TC-08](https://github.com/MarryBye/TestCycleIPZ403/issues/16) | Alternative flow: фільтр за ціною після пошуку | Fail | - | [BUG-UI-04](https://github.com/MarryBye/TestCycleIPZ403/issues/20) |
| API /pet CRUD | CHK-PET-01 (#27) | POST /pet | Pass: HTTP 200 | `tests/api_pet.spec.js` (#31) | — |
| API /pet CRUD | CHK-PET-02 (#28) | GET /pet/{petId} | Pass: HTTP 200 | `tests/api_pet.spec.js` (#31) | — |
| API /pet CRUD | CHK-PET-03 (#29) | PUT /pet | Pass: HTTP 200 | `tests/api_pet.spec.js` (#31) | — |
| API /pet CRUD | CHK-PET-04 (#30) | DELETE /pet/{petId} і повторний GET 404 | Pass: HTTP 200, потім 404 | `tests/api_pet.spec.js` (#31) | — |
| API /pet validation | NEG-PET-01 (#32) | photoUrls має неправильний тип | Fail: HTTP 500 | — | BUG-API-01 (#36) |
| API /pet validation | NEG-PET-02 (#33) | Відсутнє обов'язкове поле name | Fail: HTTP 200 | — | BUG-API-01 (#36) |
| API /pet lookup | NEG-PET-03 (#34) | Неіснуючий числовий petId | Pass: HTTP 404 | `tests/api_pet.spec.js` (#31) | — |
| API /pet lookup | NEG-PET-04 (#35) | petId не є числом | Fail: HTTP 404 з NumberFormatException | — | BUG-API-01 (#36) |
| API `/store/order` | [CHK-STORE-01](https://github.com/MarryBye/TestCycleIPZ403/issues/21) | Життєвий цикл замовлення POST -> GET -> DELETE -> GET 404 | Pass | [AUTOTEST-API-STORE](https://github.com/MarryBye/TestCycleIPZ403/issues/23): [`tests/api_store.spec.js`](../tests/api_store.spec.js#L33) | - |
| API `/store/inventory` | [CHK-STORE-02](https://github.com/MarryBye/TestCycleIPZ403/issues/22) | GET /store/inventory: 200 і JSON-об'єкт з цілими значеннями | Pass | [AUTOTEST-API-STORE](https://github.com/MarryBye/TestCycleIPZ403/issues/23): [`tests/api_store.spec.js`](../tests/api_store.spec.js#L86) | - |
| Performance `GET /store/inventory` | [LOAD-WARMUP](https://github.com/MarryBye/TestCycleIPZ403/issues/24) | Warm-up 5 RPS / 10 с, 50 запитів, SLA p95 <= 500 мс, помилок < 1 % | Заплановано (Sprint 2) | [`load-test.yml`](../load-test.yml), середовище `warmup` | - |
| Performance `GET /store/inventory` | [LOAD-STRESS](https://github.com/MarryBye/TestCycleIPZ403/issues/25) | Stress 50 RPS / 20 с, 1000 запитів, деградація і `errors.ETIMEDOUT` | Заплановано (Sprint 2) | [`load-test.yml`](../load-test.yml), середовище `stress` | BUG-PERF-01 оформлюється лише за фактом дефекту після прогону |
