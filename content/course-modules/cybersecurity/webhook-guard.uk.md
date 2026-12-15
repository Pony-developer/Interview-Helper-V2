Azure Function отримує вебхуки Dataverse про акаунти й контакти та ставить їх у чергу для ERP. Реєстрація надсилає секрет у заголовку `x-contoso-key`. Напишіть `handle(request, { secret, now, seen })`, що повертає рядок відповіді. `request` — це `{ headers, body }`; `body` — подія; `seen` — `Set`, спільний для всіх викликів. Перевіряйте в такому порядку:

1. Знайдіть заголовок **без урахування регістру** (`X-Contoso-Key` теж підходить). Немає: `401 missing key`.
2. Порівняйте його із `secret` **за сталий час**: напишіть `safeEqual(a, b)`, що завжди переглядає кожен символ довшого рядка й не зупиняється на першій відмінності. Різні: `401 wrong key`.
3. `age = now - Date.parse(body.OperationCreatedOn)`. Якщо це не число, подія старша за 5 хвилин або більш ніж на 1 хвилину в майбутньому: `400 stale event`.
4. Дозволені повідомлення: `Create` і `Update` на `account` і `contact`. Будь-що інше: `400 unexpected message <MessageName> <PrimaryEntityName>`.
5. `Depth` більше 2 (цикл плагінів): `200 ignored: depth <Depth>`.
6. Те саме `CorrelationId` + `PrimaryEntityId` + `MessageName` уже є в `seen`: `200 duplicate ignored`. Інакше додайте його.
7. `202 queued <MessageName> <PrimaryEntityName> <PrimaryEntityId>`.

## Очікуваний вивід

```text
202 queued Update account 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6
200 duplicate ignored
401 missing key
401 wrong key
202 queued Create account 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6
400 stale event
400 stale event
400 unexpected message Update systemuser
400 unexpected message Delete account
200 ignored: depth 3
400 stale event
```
