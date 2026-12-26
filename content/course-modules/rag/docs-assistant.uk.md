Зберіть увесь курс докупи: асистент для магазину «Lampa» з гібридним пошуком, правами доступу, бюджетом, перевіркою джерел і оцінюванням. `words`, іграшковий `embed` і `numbers` готові.

**Клас `Assistant`:**

- `allowed(groups)`: фрагменти, які чинні (`current`) і відкриті для всіх або хоча б для однієї з груп. Уся подальша робота — лише з ними.
- `by_words(question, chunks)`: оцінка — сума `1 / (кількість цих фрагментів зі словом)` за спільними словами. Без нульових, спершу найкращі, рівні — за id.
- `by_meaning(question, chunks, minimum)`: косинус ембедингів, щонайменше `minimum`. Округліть його до 6 цифр, щоб рівні лишалися рівними; порядок такий самий.
- `search(question, groups)`: у режимі `both` об'єднайте обидва списки через `1 / (60 + place)`; у режимах `words` і `meaning` візьміть лише один із них. Щонайбільше `k` ідентифікаторів, рівні — за id.
- `fit(ids)`: по порядку беріть фрагменти, що вміщуються в `budget` слів (`text.split()`). Ті, що не вміщуються, пропускайте.
- `ask(question, groups)`: заповніть `Trace`. Якщо щось не так, відповідь лишається `NOT_FOUND`, джерел немає, а `note` пояснює:
  - у контекст нічого не потрапило, і модель не питають: `nothing was found`;
  - вона відповіла `NOT_FOUND`: `the model refused`;
  - у квадратних дужках немає id або один із них не давали: `a wrong source`;
  - якихось `numbers` відповіді (без дужок) немає в текстах її джерел: `a number isn't confirmed`.

  Інакше `answer` — текст без дужок, а `sources` — ідентифікатори без повторів.

  Промпт: рядки `<document id="…">…</document>`, потім інструкції, а в самому кінці `Question: …`.

**`evaluate(assistant, cases)`**: `found` рахує питання з відповіддю, потрібний фрагмент яких потрапив у промпт; `right` — випадки, де джерела — це точно потрібний фрагмент або порожньо, якщо відповіді немає; `failed` — перелік невдалих питань.

Наприкінці порівняйте три режими: видно, чого не бачить кожен із пошуків.

## Очікуваний результат

```text
How do I get my cash? 
   ['rules#2'] -> ['rules#2'] -> The refund goes to the card within 5 days. ['rules#2'] 
What is E-4071? 
   ['errors#1'] -> ['errors#1'] -> E-4071: the lamp isn't connected to the network. ['errors#1'] 
Is the switch under guarantee? 
   ['warranty#1'] -> ['warranty#1'] -> The warranty on Aurora lasts 24 months and covers the switch. ['warranty#1'] 
When will the shipping arrive? 
   ['delivery#1'] -> ['delivery#1'] -> The courier brings the parcel in 3 days. ['delivery#1'] 
How many days to return a lamp? 
   ['rules#1', 'errors#1', 'errors#2'] -> ['rules#1', 'errors#1', 'errors#2'] -> A lamp can be returned within 14 days if it's clean. ['rules#1'] 
What bonus is in December? ['staff']
   ['hr#1'] -> ['hr#1'] -> The bonus in December is one salary. ['hr#1'] 
What bonus is in December? 
   [] -> [] -> The documents don't say. [] nothing was found
Who is the director? 
   [] -> [] -> The documents don't say. [] nothing was found
requests to the model: 6
the bonus got into the prompt for ['staff']: True
the bonus got into the prompt for a stranger: False
The documents don't say. | a number isn't confirmed
a wrong source
a small budget: ['rules#1']
words    {'found': '4 of 6', 'right': '6 of 8', 'failed': ['How do I get my cash?', 'When will the shipping arrive?']}
meaning  {'found': '5 of 6', 'right': '7 of 8', 'failed': ['What is E-4071?']}
both     {'found': '6 of 6', 'right': '8 of 8', 'failed': []}
```
