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
| API /pet CRUD | CHK-PET-01 (#27) | POST /pet | Pass: HTTP 200 | `tests/api_pet.spec.js` (#31) | — |
| API /pet CRUD | CHK-PET-02 (#28) | GET /pet/{petId} | Pass: HTTP 200 | `tests/api_pet.spec.js` (#31) | — |
| API /pet CRUD | CHK-PET-03 (#29) | PUT /pet | Pass: HTTP 200 | `tests/api_pet.spec.js` (#31) | — |
| API /pet CRUD | CHK-PET-04 (#30) | DELETE /pet/{petId} і повторний GET 404 | Pass: HTTP 200, потім 404 | `tests/api_pet.spec.js` (#31) | — |
| API /pet validation | NEG-PET-01 (#32) | photoUrls має неправильний тип | Fail: HTTP 500 | — | BUG-API-01 (#36) |
| API /pet validation | NEG-PET-02 (#33) | Відсутнє обов'язкове поле name | Fail: HTTP 200 | — | BUG-API-01 (#36) |
| API /pet lookup | NEG-PET-03 (#34) | Неіснуючий числовий petId | Pass: HTTP 404 | `tests/api_pet.spec.js` (#31) | — |
| API /pet lookup | NEG-PET-04 (#35) | petId не є числом | Fail: HTTP 404 з NumberFormatException | — | BUG-API-01 (#36) |
| CHK-STORE-01..02 | LOAD-WARMUP, LOAD-STRESS | `/store` і навантажувальні прогони | Pass / Fail | `tests/api_store.spec.js` | BUG-PERF-01 |
