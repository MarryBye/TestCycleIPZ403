# Матриця трасування

Матриця зв'язує Use Case, Test Case, автотести та баг-репорти наскрізним зв'язком
`Use Case → Test Case → Автотест / Bug Report`.

| Use Case | Test Case | Потік | Статус ручного прогону | Автотест | Bug Report |
|---|---|---|---|---|---|
| US-01 (#1) | TC-01 (#5) | Happy path | Pass | `tests/ui_cart.spec.js` (#9) | — |
| US-01 (#1) | TC-02 (#6) | Alternative flow | Fail | — | BUG-UI-01 (#3) |
| US-02 (#2) | TC-03 (#7) | Happy path | Pass | `tests/ui_cart.spec.js` (#9) | — |
| US-02 (#2) | TC-04 (#8) | Alternative flow | Fail | — | BUG-UI-02 (#4) |
| US-03 | TC-05 | Happy path | Pass | `tests/ui_catalog.spec.js` | — |
| US-03 | TC-06 | Alternative flow | Fail | — | BUG-UI-03 |
| US-04 | TC-07 | Happy path | Pass | `tests/ui_catalog.spec.js` | — |
| US-04 | TC-08 | Alternative flow | Fail | — | BUG-UI-04 |
| CHK-PET-01..04 | НЕГ-ПЕТ-01..04 | Ручні CRUD і негативні перевірки `/pet` | Pass / Fail | `tests/api_pet.spec.js` | BUG-API-01 |
| CHK-STORE-01..02 | LOAD-WARMUP, LOAD-STRESS | `/store` і навантажувальні прогони | Pass / Fail | `tests/api_store.spec.js` | BUG-PERF-01 |
