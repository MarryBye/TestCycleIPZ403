# Матриця трасування

Матриця зв'язує Use Case, Test Case, автотести та баг-репорти наскрізним зв'язком
`Use Case → Test Case → Автотест / Bug Report`.

| Use Case | Test Case | Потік | Статус ручного прогону | Автотест | Bug Report |
|---|---|---|---|---|---|
| US-01 | TC-01 | Happy path | Pass | `tests/ui_cart.spec.js` | — |
| US-01 | TC-02 | Alternative flow | Fail | — | BUG-UI-01 |
| US-02 | TC-03 | Happy path | Pass | `tests/ui_cart.spec.js` | — |
| US-02 | TC-04 | Alternative flow | Fail | — | BUG-UI-02 |
| US-03 | TC-05 | Happy path | Pass | `tests/ui_catalog.spec.js` | — |
| US-03 | TC-06 | Alternative flow | Fail | — | BUG-UI-03 |
| US-04 | TC-07 | Happy path | Pass | `tests/ui_catalog.spec.js` | — |
| US-04 | TC-08 | Alternative flow | Fail | — | BUG-UI-04 |
| CHK-PET-01..04 | НЕГ-ПЕТ-01..04 | Ручні CRUD і негативні перевірки `/pet` | Pass / Fail | `tests/api_pet.spec.js` | BUG-API-01 |
| API `/store/order` | [CHK-STORE-01](https://github.com/MarryBye/TestCycleIPZ403/issues/21) | Життєвий цикл замовлення POST -> GET -> DELETE -> GET 404 | Pass | [AUTOTEST-API-STORE](https://github.com/MarryBye/TestCycleIPZ403/issues/23): [`tests/api_store.spec.js`](../tests/api_store.spec.js#L33) | - |
| API `/store/inventory` | [CHK-STORE-02](https://github.com/MarryBye/TestCycleIPZ403/issues/22) | GET /store/inventory: 200 і JSON-об'єкт з цілими значеннями | Pass | [AUTOTEST-API-STORE](https://github.com/MarryBye/TestCycleIPZ403/issues/23): [`tests/api_store.spec.js`](../tests/api_store.spec.js#L86) | - |
| Performance `GET /store/inventory` | [LOAD-WARMUP](https://github.com/MarryBye/TestCycleIPZ403/issues/24) | Warm-up 5 RPS / 10 с, 50 запитів, SLA p95 <= 500 мс, помилок < 1 % | Заплановано (Sprint 2) | [`load-test.yml`](../load-test.yml), середовище `warmup` | - |
| Performance `GET /store/inventory` | [LOAD-STRESS](https://github.com/MarryBye/TestCycleIPZ403/issues/25) | Stress 50 RPS / 20 с, 1000 запитів, деградація і `errors.ETIMEDOUT` | Заплановано (Sprint 2) | [`load-test.yml`](../load-test.yml), середовище `stress` | BUG-PERF-01 оформлюється лише за фактом дефекту після прогону |
