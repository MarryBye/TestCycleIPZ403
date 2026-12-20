# Матриця трасування

Матриця зв'язує Use Case, Test Case, автотести та баг-репорти наскрізним зв'язком
`Use Case → Test Case → Автотест / Bug Report`.

| Use Case | Test Case | Потік | Статус ручного прогону | Автотест | Bug Report |
|---|---|---|---|---|---|
| US-01 | TC-01 | Happy path | Pass | `tests/ui_cart.spec.js` | — |
| US-01 | TC-02 | Alternative flow | Fail | — | BUG-UI-01 |
| [US-03](report-drafts/frontend.md#us-03-сортування-й-розмір-видачі-каталогу) | [TC-05](report-drafts/frontend-evidence/tc-05.jpg) | Happy path: сортування за назвою A–Z | Pass | [TC-05](../tests/ui_catalog.spec.js#L13) | - |
| US-03 | [TC-06](report-drafts/frontend-evidence/tc-06.jpg) | Alternative flow: View 10 після сортування | Fail | - | [BUG-UI-03](report-drafts/frontend.md#bug-ui-03-view-10-не-змінює-розмір-видачі) |
| [US-04](report-drafts/frontend.md#us-04-пошук-товарів-і-уточнення-результатів) | [TC-07](report-drafts/frontend-evidence/tc-07.jpg) | Happy path: пошук Hoodie | Pass | [TC-07](../tests/ui_catalog.spec.js#L26) | - |
| US-04 | [TC-08](report-drafts/frontend-evidence/tc-08.jpg) | Alternative flow: фільтр за ціною після пошуку | Fail | - | [BUG-UI-04](report-drafts/frontend.md#bug-ui-04-фільтр-за-ціною-скидає-пошуковий-запит) |
| US-04 | TC-07 | Happy path | Pass | `tests/ui_catalog.spec.js` | — |
| US-04 | TC-08 | Alternative flow | Fail | — | BUG-UI-04 |
| CHK-PET-01..04 | НЕГ-ПЕТ-01..04 | Ручні CRUD і негативні перевірки `/pet` | Pass / Fail | `tests/api_pet.spec.js` | BUG-API-01 |
| CHK-STORE-01..02 | LOAD-WARMUP, LOAD-STRESS | `/store` і навантажувальні прогони | Pass / Fail | `tests/api_store.spec.js` | BUG-PERF-01 |
