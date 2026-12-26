Чат став задовгим. Замініть його стару частину підсумком, але нічого не зламайте.

`turns(messages)` ділить повідомлення на ходи. Новий хід починається з повідомлення користувача, яке **не** є `tool_result`: результати інструментів теж мають роль `user`, але належать до поточного ходу.

`split_summary(text)` повертає підсумок із початку тексту й решту; без підсумку — `("", text)`.

`compact(messages, limit, keep, summarize)`:

- якщо `size(messages)` не перевищує `limit` або ходів не більше ніж `keep`, поверніть копію списку й не викликайте `summarize`;
- інакше останні `keep` ходів лишаються дослівно, а все старіше йде в `summarize(before, messages)`. `before` — попередній підсумок: якщо чат уже стискали, він лежить на початку першого повідомлення. Вийміть його звідти, щоб у `messages` був лише чистий текст;
- новий підсумок поставте на початок першого повідомлення, що лишилося: `OPEN + summary + CLOSE + text`. Так чат і далі починається з користувача й немає двох повідомлень поспіль з однаковою роллю;
- отриманих повідомлень не змінюйте: створюйте нові словники.

Остання перевірка проганяє чат на 60 ходів з інструментами й переконується, що кожен виклик завжди має свій результат.

## Очікуваний результат

```text
turns: [2, 4, 2, 4]
a summary apart: ('Olha, order 1042.', 'Thanks!') ('', 'Thanks!')
short enough: True | nothing to cut: True | requests: 0
['user', 'assistant', 'user', 'assistant', 'user', 'assistant']
<summary>
6 messages after []
</summary>

And what lamps do you have?
the summary was made from: ('', ["Hi, I'm Olha.", 'Hello, Olha!', 'Where is order 1042?', 'tool_use', 'tool_result', 'Order 1042 has been sent.'])
<summary>
6 messages after [6 messages after []]
</summary>

Where is order 8?
and now from: ('6 messages after []', ['And what lamps do you have?', 'Green and white ones.', 'Where is order 7?', 'tool_use', 'tool_result', 'Order 7 has been sent.'])
the first chat is untouched: And what lamps do you have?
60 turns, every history is correct: True | tokens sent: 6 times less
```
