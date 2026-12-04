У репозиторії магазину є лише `main` з `Initial commit`. Налаштуйте його під Git Flow і випустіть невелику функціональність інструментом **git flow**:

1. Ініціалізуйте git-flow з типовими назвами гілок і префіксами.
2. Почніть функціональність `newsletter`.
3. Створіть `newsletter.html` з рядком `<form>newsletter</form>` і закомітьте як `Add newsletter form`.
4. Завершіть функціональність.

**Мета:** гілки `main` (на `Initial commit`) і `develop`; `develop` містить `Add newsletter form` одразу після `Initial commit`; `feature/newsletter` більше не існує; HEAD на `develop`; робоча тека чиста.

Подивіться на граф після `finish`: чому цього разу немає коміту злиття? (Перечитайте правило `finish` у попередній лекції.)
