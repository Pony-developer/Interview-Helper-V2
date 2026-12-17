Побудуйте ядро тестового фреймворку, типізоване так, щоб `expect(user.name).toBe(42)` не компілювалося. `test` і типи вже є; реалізуйте:

- `expect(actual)`: повертає матчери, а також ті самі матчери під `not`, які проходять, коли звичайні впали б. Матчер, що не пройшов, кидає `Error`:
  - `toBe(expected)`: рівність через `Object.is`; повідомлення `expected <actual> to be <expected>`;
  - `toEqual(expected)`: глибока рівність звичайних об'єктів і масивів; повідомлення `expected <actual> to equal <expected>`;
  - `toThrow(fragment?)`: `actual` має бути функцією, що кидає виняток, з `fragment` у повідомленні помилки, якщо його задано; повідомлення `expected function to throw` і `expected error "<message>" to include "<fragment>"`;
  - під `not` у повідомленні замість `to` стоїть `not to`. Показуйте значення через `JSON.stringify`.
- `fn(impl)`: мок із точною сигнатурою `impl`, що записує аргументи кожного виклику в `calls`;
- `run()`: виконує тести по черзі (чекаючи на асинхронні) і друкує `✓ <name>` або `✗ <name>: <message>`, а потім `<passed> passed, <failed> failed`.

## Очікуваний результат

```text
✓ adds VAT
✓ formats a name
✓ compares deeply
✗ toBe is identity: expected {"id":1} to be {"id":1}
✓ loads a user
✓ rejects a negative price
✗ wrong message: expected error "net price can't be negative" to include "zero"
✓ not
✗ not, failing: expected [1,2] not to equal [1,2]
6 passed, 3 failed
```
