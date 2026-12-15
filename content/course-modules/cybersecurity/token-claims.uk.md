Azure Function надає API замовлень (`api://contoso-orders`) сайту Power Pages і завданню синхронізації. Бібліотека автентифікації вже перевірила підпис кожного токена й розкодувала його твердження. Напишіть `check(claims, config)`, що перевіряє решту й повертає один рядок. Зупиняйтеся на першій проблемі, у такому порядку:

1. `tid` — не `config.tenantId`: `rejected: wrong tenant`.
2. `iss` — ні `https://login.microsoftonline.com/<tenantId>/v2.0`, ні `https://sts.windows.net/<tenantId>/`: `rejected: wrong issuer`.
3. `aud` (рядок або масив рядків) не містить `config.audience`: `rejected: wrong audience`.
4. `exp` немає, або `exp + clockSkew <= now`: `rejected: expired`.
5. `nbf` є і `nbf - clockSkew > now`: `rejected: not yet valid`.
6. Якщо є `scp` (рядок через пробіл), це виклик користувача: якщо в ньому немає `config.requiredScope` — `rejected: missing scope <scope>`; інакше `OK user <preferred_username>`.
7. Інакше, якщо є `roles` (масив), це виклик застосунку: без `config.requiredRole` — `rejected: missing role <role>`; інакше `OK app <azp>`.
8. Немає ні того, ні іншого: `rejected: no permissions in token`.

## Очікуваний вивід

```text
OK user anna@contoso.com
OK app 3c4d5e6f-aaaa-4bbb-8ccc-dddeeefff000
rejected: wrong audience
rejected: wrong tenant
rejected: wrong issuer
OK user bohdan@contoso.com
rejected: expired
rejected: not yet valid
rejected: missing scope Orders.Read
rejected: missing role Orders.Sync
rejected: no permissions in token
```
