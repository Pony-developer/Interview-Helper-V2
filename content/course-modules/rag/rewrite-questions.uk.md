Підготуйте питання користувача до пошуку. Модель може відповісти будь-що, тож кожна функція повинна мати запасний вихід.

**`standalone(question, history, model, last)`**

- без історії поверніть питання як є, модель не питайте;
- інакше заповніть шаблон `REWRITE`: `history` — це останні `last` повідомлень рядками `role: text`;
- приберіть пробіли й лапки `"` навколо відповіді. Вона годиться, якщо не порожня, вміщується в один рядок, має щонайбільше 200 символів і не загубила жодного з `codes` питання;
- якщо не годиться, поверніть останнє питання **користувача** з історії та це, через пробіл.

**`variants(question, model, n)`** повертає саме питання, а після нього щонайбільше `n` інших. Беріть масив JSON від першої `[` до останньої `]`: модель може написати щось навколо. Пропускайте все, що не є непорожнім рядком, і повтори незалежно від регістру. Якщо JSON зламаний, лишається тільки питання.

**`search_all(questions, search, k)`** шукає за кожним питанням і об'єднує списки: `1 / (60 + place)`, рівні — за id. Якщо один із пошуків кидає `ConnectionError`, продовжуйте без нього; якщо зазнали невдачі всі, киньте помилку.

## Очікуваний результат

```text
How long is the warranty on the lamp Aurora?
Rewrite the last question so that it's clear without the conversation. Answer with the question only.
user: Do you have the lamp Aurora?
assistant: Yes, there are 3 left.
user: Is it bright?
assistant: Up to 60 W.
Last question: And the warranty?
the first question isn't sent: Where are you? 1
a fallback: Is it bright? What's E-4071?
a fallback: Is it bright? What's E-4071?
a fallback: Is it bright? What's E-4071?
a fallback: Is it bright? What's E-4071?
codes are in place: What does the error e-4071 of the lamp Aurora mean?
['How do I get a refund?', 'Return of money', 'Money back', 'Cancel a payment']
['How do I get a refund?']
['How do I get a refund?']
['How do I get a refund?']
['How do I get a refund?', 'Money back']
one question: ['delivery', 'prices']
three questions: ['cards', 'refunds', 'delivery']
one of them failed: ['cards', 'refunds']
all of them failed: ConnectionError
```
