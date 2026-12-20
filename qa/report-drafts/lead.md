# Чернетка матеріалів звіту: Учасник 1 (QA Lead, CI/CD & E2E Architect)

## Розділ 1. Планування та ручне тестування UI

### 1.1 Організація робочого простору та Kanban-дошки

Репозиторій проєкту: https://github.com/MarryBye/TestCycleIPZ403.

Для планування та баг-трекінгу використано GitHub-native інструменти: GitHub Project, GitHub Issues, Pull Requests і GitHub Actions. Окремий зовнішній сервіс не створювався.

- GitHub Project: Kanban-дошка з колонками `Todo`, `In Progress`, `In Review`, `Done`.
- Поля картки: `Type` (Use Case, Test Case, Autotest, Bug, Load Test, Docs, Setup), `Module` (UI, API /pet, API /store, CI/CD, Performance, Report), `Severity` (Critical, Major, Minor), `Sprint` (Sprint 1, Sprint 2, Release).
- Метки: `type:*`, `area:*`, `severity:*`, `role:*`.
- Milestones: `Sprint 1`, `Sprint 2`, `Release`.
- Шаблони Issues: форма `Task / Use Case / Test Case / Autotest` для задач і тест-кейсів та форма `Bug Report` для дефектів.
- Основна гілка `main` захищена: прямі коміти заборонені, зміни вносяться лише через Pull Request, обов'язкові `Approve` рев'юера, зелений status check `Playwright (chromium)`, актуальність гілки та закриті обговорення.

Скріншот дошки та налаштувань полів додається під час інтеграції звіту.

### 1.2 Автоматизація правил дошки (заміна Butler)

Замість зовнішніх правил Butler використано вбудовані автоматизації GitHub Project і репозиторію:

- нові Issues і Pull Requests автоматично додаються до Project (`Auto-add to project`);
- закрита Issue переходить у статус `Done` (`Item closed`);
- смержений Pull Request переходить у статус `Done` (`Pull request merged`);
- Issues створюються за шаблонами з обов'язковими полями ID, ролі, спринту, модуля, опису та Definition of Done;
- мітки `severity:*` дублюють критичність дефектів для фільтрації та діаграми розподілу дефектів.

### 1.3 Базові Use Cases (Учасник 1)

#### US-01. Перегляд картки товару в каталозі

Issue: https://github.com/MarryBye/TestCycleIPZ403/issues/1

- Актор: покупець (гість) на сайті AcademyBugs.
- Передумова: відкрито каталог https://academybugs.com/find-bugs/.
- Основний потік: знайти товар DNK Yellow Shoes у каталозі, відкрити його картку, перевірити назву, ціну, зображення та опис товару.
- Альтернативний потік: у картці товару виявлено дефект зображення (зображення відображається не повністю); зафіксувати фактичний результат і скріншот для баг-репорту.
- Очікуваний результат: картка товару відкривається, дані товару відображаються коректно.

#### US-02. Керування товарами в кошику

Issue: https://github.com/MarryBye/TestCycleIPZ403/issues/2

- Актор: покупець на сайті AcademyBugs.
- Передумова: відкрито каталог https://academybugs.com/find-bugs/.
- Основний потік: додати товар Blue Tshirt у кошик, відкрити кошик, перевірити наявність товару, кількість і загальну суму.
- Альтернативний потік: збільшити кількість товару понад 2 шт. і натиснути UPDATE; перевірити, що кількість збереглася, а загальна сума перерахована коректно.
- Очікуваний результат: товар додається в кошик, кількість і сума відображаються та перераховуються коректно.

### 1.5 Тест-кейси та матриця трасування

Матриця трасування: `qa/traceability-matrix.md`.

| ID | Use Case | Потік | Кроки | Очікуваний результат | Статус | Issue |
|---|---|---|---|---|---|---|
| TC-01 | US-01 | Happy Path | Відкрити каталог, знайти DNK Yellow Shoes, відкрити картку товару, перевірити назву та ціну | Відкрито сторінку DNK Yellow Shoes, назва та ціна відображаються коректно | Pass | https://github.com/MarryBye/TestCycleIPZ403/issues/5 |
| TC-02 | US-01 | Alternative Flow | Відкрити каталог у View 25, знайти картку Dark Grey Jeans, перевірити повноту зображення | Зображення товару повністю заповнює область картки, без білої смуги справа | Fail | https://github.com/MarryBye/TestCycleIPZ403/issues/6 |
| TC-03 | US-02 | Happy Path | Відкрити каталог, знайти Blue Tshirt, натиснути ADD TO CART, відкрити кошик, перевірити товар, кількість і ціну | Blue Tshirt у кошику, кількість 1, ціна $79.92 | Pass | https://github.com/MarryBye/TestCycleIPZ403/issues/7 |
| TC-04 | US-02 | Alternative Flow | Відкрити кошик із товаром, збільшити кількість до 3 шт. або більше, натиснути UPDATE | Кількість зберігається, загальна сума перераховується коректно | Fail | https://github.com/MarryBye/TestCycleIPZ403/issues/8 |

### 1.6 UI баг-репорти

#### BUG-UI-01. Зображення товару Dark Grey Jeans у каталозі відображається не повністю

Issue: https://github.com/MarryBye/TestCycleIPZ403/issues/3

- Severity: Minor (на AcademyBugs зазначено Medium).
- Модуль: UI Frontend (AcademyBugs).
- Пов'язаний Use Case: US-01.
- Провалений Test Case: TC-02.
- Кроки відтворення:
  1. Відкрити https://academybugs.com/find-bugs/.
  2. Переконатися, що вибрано View 25.
  3. Знайти картку товару Dark Grey Jeans (друга картка у верхньому ряду, ціна $46.00).
  4. Порівняти область зображення Dark Grey Jeans із картками DNK Yellow Shoes і Flamingo Tshirt.
- Очікуваний результат: зображення товару повністю заповнює відведену область картки, без порожнього простору справа.
- Фактичний результат: зображення Dark Grey Jeans відображається не повністю, справа в області зображення залишається біла порожня смуга.
- Докази: скріншот у Issue #3 та локальні файли `docs/V/1.png`, `docs/V/1.gif`, опис `docs/V/1.txt` (вбудоване підтвердження AcademyBugs, Visual bug #6).

#### BUG-UI-02. Кількість товару в кошику скидається до 2 після натискання UPDATE

Issue: https://github.com/MarryBye/TestCycleIPZ403/issues/4

- Severity: Major (на AcademyBugs зазначено High).
- Модуль: UI Frontend (AcademyBugs).
- Пов'язаний Use Case: US-02.
- Провалений Test Case: TC-04.
- Кроки відтворення:
  1. Відкрити https://academybugs.com/find-bugs/.
  2. Додати товар Blue Tshirt у кошик, натиснувши ADD TO CART.
  3. Відкрити кошик (View Cart або https://academybugs.com/my-cart/).
  4. Збільшити кількість товару в кошику до 3 шт.
  5. Натиснути UPDATE.
- Очікуваний результат: кількість товару залишається 3 шт., загальна сума перераховується відповідно до нової кількості.
- Фактичний результат: після натискання UPDATE кількість товару скидається до 2 шт.; збільшити кількість понад 2 шт. неможливо.
- Докази: скріншот у Issue #4 та локальні файли `docs/F/1.png`, `docs/F/1.gif`, опис `docs/F/1.txt` (вбудоване підтвердження AcademyBugs, Functional bug #1).

## Розділ 3. Архітектура автотестів та CI/CD

### 3.1 Структура репозиторію та Git-процес

- Основна гілка: `main` (захищена, прямі коміти заборонені).
- Робочі гілки: `feat/denys-ui-catalog`, `feat/arsen-api-pet`, `feat/mykyta-api-store`, `feat/viktor-ui-cart`.
- Кожна задача виконується в окремій гілці від актуального `main`; зміни потрапляють у `main` лише через Pull Request після `Approve` призначеного рев'юера та зеленого CI.
- Merge виконує QA Lead методом Squash and merge; після merge гілка видаляється, пов'язана Issue закривається через `Closes #<номер>`.
- Матриця крос-рев'ю: PR Віктора рев'юить Арсен, PR Арсена рев'юить Віктор, PR Дениса рев'юить Микита, PR Микити рев'юить Денис.

### 3.2 UI автотести

Файл: `tests/ui_cart.spec.js`.

- TC-01 (`перехід у картку товару DNK Yellow Shoes`): відкриття каталогу, перевірка картки товару DNK Yellow Shoes, перехід на сторінку товару, перевірка URL, заголовка та ціни `$45.00`.
- TC-03 (`додавання товару Blue Tshirt у кошик`): відкриття каталогу, натискання ADD TO CART для Blue Tshirt, перевірка підтвердження додавання, перехід у кошик, перевірка рядка товару, назви, ціни `$79.92` та кількості `1`.

UI-тести використовують повний URL `https://academybugs.com/find-bugs/`, оскільки `baseURL` у `playwright.config.js` вказує на Swagger Petstore. Локальний запуск: `npx playwright test tests/ui_cart.spec.js --project=chromium` (результат: 2 passed).

PR: https://github.com/MarryBye/TestCycleIPZ403/pull/10.

### 3.4 Конфігурація Playwright

`playwright.config.js`:

- `testDir: './tests'`;
- `baseURL: 'https://petstore.swagger.io/v2'` для API-тестів;
- активний лише проєкт `chromium`; `firefox` і `webkit` закоментовані, щоб уникнути конфліктів паралельних запитів до спільного сервера Petstore;
- `workers: 1`, `fullyParallel: false`;
- `retries: process.env.CI ? 1 : 0`;
- репортери: `list` і `html` (`playwright-report/`).

### 3.5 GitHub Actions та Code Review

Workflow `.github/workflows/playwright.yml`:

- тригери: push у `main`, Pull Request у `main`, ручний запуск `workflow_dispatch`;
- job `Playwright (chromium)`: checkout, Node.js 20, `npm ci`, встановлення Chromium, запуск `npx playwright test`;
- HTML-звіт Playwright завантажується артефактом `playwright-report` із терміном зберігання 7 днів;
- після появи перших реальних тестів параметр `--pass-with-no-tests` прибрано з workflow, тому червоний прогін тестів блокує merge.

Скріншоти Pull Request із коментарями Code Review та зелений прогін GitHub Actions додаються під час інтеграції звіту.
