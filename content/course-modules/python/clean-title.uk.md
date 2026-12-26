Назви, скопійовані з документів, приходять із зайвими пробілами, а вебадресі потрібна їхня чиста форма. Перетворіть сиру назву на:

- `title`: без пробілів на краях і рівно з **одним** пробілом між словами;
- `slug`: назва малими літерами, без `:`, `(` і `)`, з `-` замість пробілів;
- `preview`: перші 24 символи назви та символ `…`.

Далі порахуйте слова в назві й перевірте, чи закінчується вона на `Edition)`. Цикли не потрібні: досить методів рядка та зрізу.

## Очікуваний результат

```text
'Retrieval-Augmented Generation: A Practical Guide (2nd Edition)'
retrieval-augmented-generation-a-practical-guide-2nd-edition
Retrieval-Augmented Gene…
Words: 7
Ends with an edition: True
```
