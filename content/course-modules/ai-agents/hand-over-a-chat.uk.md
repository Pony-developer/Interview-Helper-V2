У підтримці агенції працюють три агенти: загальний, один для бронювань і один для оплат. Кожен має свої інструкції та інструменти. Напишіть стійку, яка передає розмову між ними й не дає їм перекидати клієнта туди-сюди.

`model(agent, messages, tools)` повертає одне з трьох:

- `{"text": "…"}`: відповідь клієнтові;
- `{"call": "name", "args": {…}}`: виклик інструмента;
- `{"handoff": "name", "note": "…"}`: передати розмову іншому агентові.

`messages` — список пар `(хто, текст)`. Уся історія спільна, тож клієнт нічого не повторює. `tools` — відсортовані назви інструментів лише **цього** агента.

`Desk.say(text)` додає `("customer", text)` і повертає відповідь:

1. спитайте модель активного агента;
2. `text`: додайте `(агент, текст)` в історію й поверніть його. Активний агент **лишається** й для наступного повідомлення клієнта;
3. `call`: якщо агент має такий інструмент, додайте `("tool", результат)`, інакше `("tool", "billing has no tool book")`: права не переходять разом із розмовою. Виняток інструмента дає `("tool", "error: …")`. Поверніться до пункту 1;
4. `handoff`: дозволено лише тим, хто є в `agent.can_pass_to`; інакше додайте `("tool", "booking can't pass to boss")` і поверніться до пункту 1. Якщо отримувач **уже був активним** під час цього повідомлення клієнта, це пінг-понг: кличте людину. Інакше додайте `("note", "general -> billing: нотатка")`, змініть активного й поверніться до пункту 1;
5. після `STEPS` запитів до моделі на одне повідомлення теж кличте людину.

Покликати людину означає: поставити `self.human = True`, додати `("desk", HUMAN)` і повернути `HUMAN`. Після цього `say` лише додає повідомлення клієнта в історію й повертає `HUMAN`, не питаючи моделі: розмову тепер веде людина.

## Очікуваний результат

```text
--- a handover
> How much money do I have?
< You have 2000 UAH.
> Pay 900 for the light
< Done.
('customer', 'How much money do I have?')
('note', 'general -> billing: asks about the balance')
('tool', '2000 UAH')
('billing', 'You have 2000 UAH.')
('customer', 'Pay 900 for the light')
('tool', 'paid 900')
('billing', 'Done.')
the agents and their tools: [('general', [], 1), ('billing', ['balance', 'pay'], 2)] | paid: [900]
--- other people's rights
> Book the Attic and pay
< The Attic is yours.
['booking has no tool pay', "booking can't pass to boss", 'Attic is booked'] | paid: [900]
--- ping-pong
> Give me my money back
< I'm passing you to a colleague, they'll answer here.
> Hello?
< I'm passing you to a colleague, they'll answer here.
('customer', 'Hello?') | requests to the model: 2
--- in circles
> Pay 9000
< I'm passing you to a colleague, they'll answer here.
[('tool', 'error: over the limit of 5000'), ('tool', 'error: over the limit of 5000')] | requests to the model: 6 | a person is needed: True
--- returning later is fine
> A hall, please
< Which date?
> And when do you open?
< We open at nine.
active: general
```
