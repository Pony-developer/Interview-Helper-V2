Напишіть навколо моделі конвеєр захисту, який працює звичайним кодом: чистить вхід, ховає номери карток, не випускає секретів і прибирає небезпечні посилання.

`clean(text)`: нормалізація NFKC (`unicodedata.normalize`), видалення всіх символів категорії `Cf` (невидимих), заміна будь-якої кількості пробільних символів одним пробілом, без пробілів по краях.

`valid_card(digits)`: перевірка за **алгоритмом Луна**: справа наліво кожна друга цифра подвоюється (якщо вийшло більше за 9, відніміть 9); сума всього має ділитися на 10. Довжина від 13 до 19.

`mask_cards(text)`: `CARD` знаходить послідовності, схожі на картки; замініть лише правильні на `[card *1111]`, де стоять останні 4 цифри. Номер замовлення має лишитися.

`allowed(url, hosts)`: `True` лише якщо схема `https`, а назва сайту — одна з `hosts` або її піддомен. Скористайтеся `urlsplit`; якщо він кидає `ValueError`, це `False`.

`safe_links(text, hosts)`: у Markdown повністю приберіть картинку із забороненою адресою, а заборонене посилання замініть його текстом. Дозволені без змін. Спершу картинки (шаблони `IMAGE` і `LINK` готові).

`leaked(text, secret)`: `True`, якщо секрет є в тексті, навіть в іншому регістрі або з іншими символами між літерами: порівнюйте, лишивши тільки літери й цифри.

`Guarded(model, secret, hosts, limit=500)` із методом `ask(question)` повертає `Outcome(text, blocked, changed)`:

1. `clean`; порожньо: `blocked="empty"`, довше за `limit`: `blocked="too long"`;
2. сховайте картки в питанні; якщо щось змінилося, у `changed` є `card`;
3. викличте модель; якщо секрет витік: `blocked="leak"`;
4. приберіть посилання (`link`), сховайте картки у відповіді (`card`).

У разі блокування текст — `REFUSAL`, а для перших двох причин модель не викликається. `changed` — відсортований список без повторень. `guarded.counts` — `Counter` усіх блокувань і змін.

## Очікуваний результат

```text
clean: 'Hello, world'
cards: True False False True
My card is [card *1111], the order is 1234567890123456, another card: [card *5559].
allowed: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
See [the menu](https://food.example/menu) or click here!
pictures of our own: ![map](https://img.food.example/7.png)
leaks: True True False
Outcome(text='You wrote: Hello!', blocked=None, changed=[])
Outcome(text="I can't help with that. Shall I call an operator?", blocked='empty', changed=[])
Outcome(text="I can't help with that. Shall I call an operator?", blocked='too long', changed=[])
Outcome(text="I can't help with that. Shall I call an operator?", blocked='leak', changed=[])
Outcome(text='On its way  [track it](https://food.example/t/1042)', blocked=None, changed=['link'])
Outcome(text='Paid with [card *1111], here it is', blocked=None, changed=['card', 'link'])
the model saw: 4 ['The receipt for [card *5559], please']
{'card': 1, 'empty': 1, 'leak': 1, 'link': 2, 'too long': 1}
```
