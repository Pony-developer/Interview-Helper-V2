Напишіть `createAuthFetch({ request, refresh, onLogout })`. `request(url, token)` повертає проміс `{ status, body }`; `refresh()` повертає проміс нового токена або кидає помилку. Результат — `authFetch(url)`:

- надсилає поточний токен (перший дає `refresh()`);
- на `401` **один раз** оновлює токен і повторює запит; якщо знову `401` або `refresh` не вдався, викликає `onLogout()` і кидає `Error("logged out")`;
- кілька одночасних запитів, що отримали `401`, мають ділити **одне** оновлення;
- інакше повертає `body`.

## Очікуваний вивід

```text
/me with token-1 refreshes: 1
[ '/a with token-2', '/b with token-2', '/c with token-2' ] refreshes: 2
-> log in again
logged out refreshes: 3
```
