# Побудова комплексного конвеєра забезпечення якості: від ручної валідації до CI/CD

[![Playwright Tests](https://github.com/MarryBye/TestCycleIPZ403/actions/workflows/playwright.yml/badge.svg)](https://github.com/MarryBye/TestCycleIPZ403/actions/workflows/playwright.yml)

Командний проєкт з дисципліни **«Якість програмного забезпечення та тестування»** (спеціальність ІПЗ, 4 курс).

Проєкт об'єднує ручне тестування UI, автоматизацію UI та REST API у Playwright, навантажувальне тестування в Artillery і безперервну інтеграцію в GitHub Actions.

## Тестовані системи

- **Frontend UI:** вебмагазин AcademyBugs — <https://academybugs.com/find-bugs/>
- **Backend REST API:** Swagger Petstore — <https://petstore.swagger.io/v2>

## Команда

| Учасник | Роль | Відповідальність |
|---|---|---|
| Лук'янов Віктор | QA Lead, CI/CD & E2E Architect | Репозиторій і дошка, `playwright.config.js`, GitHub Actions, базові UI Use Cases, `tests/ui_cart.spec.js`, Code Review, Merge, фінальний звіт |
| Стуєнко Денис | Frontend UI QA Engineer | Нові UI Use Cases, `tests/ui_catalog.spec.js`, UI баг-репорти, Code Review |
| Вахідов Арсен | Backend API QA Engineer | Ручні CRUD і негативні перевірки `/pet`, `tests/api_pet.spec.js`, API баг-репорт, Code Review |
| Лапін Микита | Performance & Analytics QA Engineer | `/store` автотести `tests/api_store.spec.js`, `load-test.yml`, Artillery, QA-дашборд, аналіз SLA, Code Review |

## Посилання

- **Дошка завдань (GitHub Project):** <https://github.com/users/MarryBye/projects/1>
- **GitHub Actions:** <https://github.com/MarryBye/TestCycleIPZ403/actions>
- **Командний звіт:** [REPORT.docx](REPORT.docx)
- **Матриця трасування:** [qa/traceability-matrix.md](qa/traceability-matrix.md)

## Стек

- Playwright (JavaScript, Node.js) — UI та API автоматизація
- Swagger UI / OpenAPI — ручне дослідження REST API
- Artillery (YAML) — навантажувальне та стрес-тестування
- GitHub Issues, GitHub Projects, Pull Requests, Code Review — планування та баг-трекінг
- GitHub Actions — CI/CD та публікація HTML-звіту Playwright

## Структура репозиторію

```text
.github/
  workflows/playwright.yml       # CI: запуск Playwright у chromium та артефакт HTML-звіту
  ISSUE_TEMPLATE/                # форми Issue для задач і баг-репортів
  PULL_REQUEST_TEMPLATE.md       # шаблон Pull Request
tests/                           # UI та API автотести Playwright
  ui_cart.spec.js                # Учасник 1
  ui_catalog.spec.js             # Учасник 2
  api_pet.spec.js                # Учасник 3
  api_store.spec.js              # Учасник 4
qa/
  traceability-matrix.md         # матриця трасування Use Case → Test Case → Автотест / Bug
  report-drafts/                 # чернетки розділів звіту від учасників
dashboard/                       # фінальний QA-дашборд (4 діаграми)
load-test.yml                    # сценарій навантажувального тестування Artillery
playwright.config.js             # конфігурація Playwright (лише chromium, baseURL Petstore)
package.json / package-lock.json # залежності Node.js
REPORT.docx                      # єдиний командний звіт
```

## Швидкий старт

```bash
npm ci
npx playwright install chromium
npx playwright test
npx playwright show-report
```

Корисні команди:

```bash
npm run test:ui      # лише UI-тести
npm run test:api     # лише API-тести
npm run report       # відкрити HTML-звіт Playwright
```

## Правила командної роботи

- Основна гілка `main` захищена: прямі коміти заборонені, зміни вносяться лише через Pull Request.
- Формат гілок: `feat/ім'я-назва-задачі` (наприклад, `feat/viktor-ui-cart`).
- Кожен PR проходить автоматичний прогін Playwright і крос-рев'ю іншим учасником.
- Злиття PR у `main` виконує QA Lead після Approve та зеленого CI.
- Важкі звіти (`playwright-report/`, `test-results/`, `report.json`, `node_modules/`) не комітяться.
