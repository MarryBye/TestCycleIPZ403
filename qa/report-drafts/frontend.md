# Перевірка каталогу AcademyBugs

Початкова сторінка: [каталог AcademyBugs](https://academybugs.com/find-bugs/).
Середовище: Chromium 161.0.8219.4, macOS 27.0.1, область перегляду 1365 × 1000.

## Сценарії користувача

- [US-03: сортування й кількість товарів на сторінці](https://github.com/MarryBye/TestCycleIPZ403/issues/11). Покупець сортує товари за назвою або після сортування обмежує їх кількість до 10 на сторінці.
- [US-04: пошук і фільтрація за ціною](https://github.com/MarryBye/TestCycleIPZ403/issues/12). Покупець шукає товар за назвою або додатково звужує результати за ціною.

## Перевірки

| Сценарій | Перевірка | Дії | Очікувано | Фактично | Підсумок |
|---|---|---|---|---|---|
| US-03 | [TC-05](https://github.com/MarryBye/TestCycleIPZ403/issues/13) | Вибрати Title A–Z у каталозі. | Товари впорядковано за назвою. | 18 товарів в алфавітному порядку. | Пройдено, [знімок](frontend-evidence/tc-05.jpg) |
| US-03 | [TC-06](https://github.com/MarryBye/TestCycleIPZ403/issues/14) | Після Title A–Z натиснути View 10. | Перші 10 товарів у тому самому порядку. | Залишилося 18 товарів і View 25; з’явилося повідомлення про збій. | Не пройдено, [знімок](frontend-evidence/tc-06.jpg) |
| US-04 | [TC-07](https://github.com/MarryBye/TestCycleIPZ403/issues/15) | Відкрити Blue Hoodie, ввести `Hoodie` у поле пошуку й натиснути Search. | Показано лише товари, що відповідають запиту. | Один товар: Blue Hoodie. | Пройдено, [знімок](frontend-evidence/tc-07.jpg) |
| US-04 | [TC-08](https://github.com/MarryBye/TestCycleIPZ403/issues/16) | У результатах пошуку `Hoodie` вибрати діапазон $15.00 – $19.99. | Жоден товар не відповідає обом умовам. | Запит скинуто, показано Flamingo Tshirt за $15.14. | Не пройдено, [знімок](frontend-evidence/tc-08.jpg) |

## Дефекти інтерфейсу

| Дефект | Критичність | Сценарій і перевірка | Підтвердження |
|---|---|---|---|
| [BUG-UI-03: View 10 не змінює кількість товарів](https://github.com/MarryBye/TestCycleIPZ403/issues/19) | Значна (Major) | US-03, TC-06 | [Знімок збою](frontend-evidence/tc-06.jpg), [дефект № 22 на AcademyBugs](frontend-evidence/bug-ui-03-counter.jpg) |
| [BUG-UI-04: фільтр за ціною скидає запит](https://github.com/MarryBye/TestCycleIPZ403/issues/20) | Значна (Major) | US-04, TC-08 | [До](frontend-evidence/tc-07.jpg) і [після фільтрації](frontend-evidence/tc-08.jpg). Підтвердження в лічильнику AcademyBugs не зафіксовано. |

## Автоматичні перевірки

- [TC-05: сортування](../../tests/ui_catalog.spec.js#L13) і [TC-07: пошук](../../tests/ui_catalog.spec.js#L26). У Chromium пройшли обидві перевірки. Невдалі сценарії не автоматизовано.
- [Задача № 17](https://github.com/MarryBye/TestCycleIPZ403/issues/17), [запит на злиття № 18](https://github.com/MarryBye/TestCycleIPZ403/pull/18), [успішна перевірка GitHub Actions](https://github.com/MarryBye/TestCycleIPZ403/actions/runs/50637418875).