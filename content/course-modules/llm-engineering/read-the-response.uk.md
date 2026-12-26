Напишіть шар між API та вашим застосунком: що прийшло, чи можна це використати і скільки воно коштувало?

`read(response)` повертає `Reply`:

| `stop_reason` | `status` |
| --- | --- |
| `end_turn`, `stop_sequence` | `ok` або `empty`, якщо тексту немає |
| `max_tokens` | `cut` |
| `tool_use` | `tools` |
| `refusal` | `refused` |
| будь-що інше | `unknown` |

- `text` — усі текстові блоки, з'єднані разом, без пробілів по краях; блоки інших типів пропускайте, зокрема й ті, про які ви ніколи не чули;
- `calls` — блоки `tool_use`, але **лише** зі статусом `tools`: в обрізаній відповіді виклик міг прийти з половиною параметрів.

`cost(usage, price)` — ціна запиту. Є чотири види токенів: `input_tokens`, `output_tokens`, `cache_read_input_tokens`, `cache_creation_input_tokens`. Поля може не бути, або воно може дорівнювати `None`. Ціни — за мільйон токенів.

`Meter` підсумовує відповіді. `cached` — частка вхідних токенів, прочитаних із кешу: `input_tokens` містить лише ті, що **не** пройшли через кеш, тож увесь вхід — це сума трьох полів. Без жодного запиту це `0.0`.

## Очікуваний результат

```text
Reply(status='ok', text='Order 1042 comes on Monday.', calls=[])
Reply(status='cut', text='Order 1042 comes on Mon', calls=[])
Reply(status='tools', text='Let me look.', calls=[{'type': 'tool_use', 'id': 'toolu_1', 'name': 'find_order', 'input': {'number': 1042}}])
Reply(status='empty', text='', calls=[])
Reply(status='refused', text='', calls=[])
ok unknown
0.0070 0.0052
10 requests, $0.0604, 87% of the input came from the cache
without a cache it would be $0.1860
nothing yet: 0.0
```
