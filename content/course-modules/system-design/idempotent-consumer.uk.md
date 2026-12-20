Споживач платежів отримує повідомлення **щонайменше один раз**: деякі приходять двічі, деякі падають, і їх треба повторити. Напишіть `createConsumer(maxAttempts)`, що повертає `consume(msg)`, `balances()` і `deadLetters()`.

`consume(msg)` викликає наданий `handle(msg, attempt, balances)` (спроби нумеруються з 1) і повертає один рядок журналу:

- якщо повідомлення з тим самим `id` уже застосовано: `<id> duplicate, skipped` (не викликайте `handle`);
- якщо `id` повідомлення вже в списку мертвих листів: `<id> already in DLQ, skipped`;
- інакше пробуйте до `maxAttempts` разів; `handle` кидає виняток при невдалій спробі. При успіху поверніть `<id> applied` або `<id> applied after <n> attempts`, якщо знадобилося більше однієї спроби;
- якщо всі спроби невдалі, додайте `id` до списку мертвих листів і поверніть `<id> failed <maxAttempts> times, sent to DLQ`.

`balances()` повертає об'єкт балансів, який оновлює `handle`; `deadLetters()` повертає список id у DLQ по порядку.

## Очікуваний вивід

```text
m1 applied
m2 applied
m1 duplicate, skipped
m3 applied after 3 attempts
m4 failed 3 times, sent to DLQ
m2 duplicate, skipped
m5 applied
m4 already in DLQ, skipped
balances: {"A":70,"B":70}
dead letters: m4
```
