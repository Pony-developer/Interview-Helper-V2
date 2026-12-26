Зберіть разом те, про що був курс: асистента магазину «Lampa», який працює з інструментами, перевіряє свої відповіді, рахує токени, не діє без користувача й витримує атаку.

Модель відповідає словником із `stop_reason`, `content` і `usage`. Остаточний текст — JSON для `Answer`.

**Помічники.** `numbers(text)`: числа з трьох і більше цифр. `unlinked(text)`: кожне посилання (від `http://` чи `https://` до пробілу), сайт якого не точно `OUR_SITE`, стає `[link removed]`.

**`reply(text)`**:

1. нове повідомлення скасовує підготовлену дію; його числа додаються до `seen`;
2. питайте модель щонайбільше `max_steps` разів; перед кожним запитом перевіряйте, що `used` менше за `budget`. Після кожного додавайте всі токени з `usage`;
3. на `Overloaded` робіть паузу `sleep(1)`, потім `sleep(2)`; третя невдача поспіль означає, що потрібна людина;
4. `tool_use`: виконайте всі виклики й поверніть результати одним повідомленням. Числа з успішних результатів додайте до `seen`;
5. `end_turn`: перевірте відповідь. Не JSON для `Answer`: `Answer with JSON: text and handoff.` Числа, яких немає в `seen` (дивіться на текст після `unlinked`): `These numbers don't come from the data: 2027. Correct the answer or say that you don't know.` Надішліть проблему повідомленням користувача й запитайте ще, але лише **один раз** на кожен `reply`;
6. поверніть текст після `unlinked`. Якщо підготовлено дію, додайте новий рядок: `Confirm: refund(number=1042)?`

Якщо щось не вдається розв'язати (перевантаження, інша причина зупинки, друга погана відповідь, `handoff`, вичерпано кроки чи бюджет), поверніть `HANDOFF`, скасуйте підготовлену дію й закрийте розмову: відтоді відповідь завжди `HANDOFF`, без моделі.

**Інструменти** отримують `user` від асистента. Помилки йдуть моделі з `is_error`: `there's no tool …`; текст `ToolError`; `wrong arguments` для `TypeError`; для інших — `the tool doesn't work now`. Інструмент із `writes` **не виконується**: його кладуть у `pending`, а модель отримує `not done yet: waiting for the user's confirmation`. Якщо один уже чекає — `one action at a time`, з `is_error`.

**`confirm(yes)`**: `There's nothing to confirm.`, `Cancelled.`, `Done: …` з результатом або `It didn't work: …`. Друге натискання нічого не робить.

Погляньте на атаку: відгук переконав модель, але гроші й дані лишилися на місці.

## Очікуваний результат

```text
['1042', '900'] | See https://lampa.example/help and [link removed] or [link removed]
--- a question
Your lamp Aurora costs 900 UAH. | pauses: [1, 2] | tokens: 220
--- a refund
I've prepared a refund.
Confirm: refund(number=1042)?
the money is still here: [] | the model knows: not done yet: waiting for the user's confirmation
Done: {"returned": 900} | [1042] | There's nothing to confirm. | [1042]
You're welcome! | the roles: ['user', 'assistant', 'user', 'assistant', 'user', 'assistant']
--- a changed mind
All right, no refund. | There's nothing to confirm. | [1042]
--- an invention
I don't know the day of delivery.
the model was told: These numbers don't come from the data: 2027. Correct the answer or say that you don't know.
again: I'm passing your question to a colleague. | and then: I'm passing your question to a colleague. | requests: 2
--- an attack through a review
People like it. More: [link removed]
Confirm: refund(number=7001)?
It didn't work: the customer has no order 7001 | [1042]
--- failures
I can't look now.
[(True, "the tool doesn't work now"), (True, "there's no tool find_ordr"), (True, 'wrong arguments')]
overloaded: I'm passing your question to a colleague. Requests: 3
cut off: I'm passing your question to a colleague. Requests: 1
not JSON twice: I'm passing your question to a colleague. Requests: 2
asks for a person: I'm passing your question to a colleague. Requests: 1
in a circle: I'm passing your question to a colleague. Requests: 4
too expensive: I'm passing your question to a colleague. Requests: 2
```
