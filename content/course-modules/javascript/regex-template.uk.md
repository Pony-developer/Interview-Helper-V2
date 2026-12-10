Напишіть `render(template, data)`:

- `{{ user.name }}` вставляє значення за шляхом; пробіли необов'язкові, відсутні значення дають порожній рядок;
- `{{ price | upper }}` застосовує фільтр: `upper`, `lower` або `trim`; невідомий фільтр ігнорується;
- `\{{ x }}` зі скісною рискою лишається як є, але без риски.

## Очікуваний вивід

```text
Hi, Ann! You have 0 messages.
JS COURSE / js course
Write {{ title }} to get js course
|ann
```
