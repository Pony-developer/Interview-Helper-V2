## Політика одного джерела

**Джерело** (origin) — це схема + хост + порт: `https://contoso.crm4.dynamics.com` і `https://portal.contoso.com` — різні джерела. **Політика одного джерела** (same-origin policy) дозволяє сторінці надсилати запити майже куди завгодно, але **читати** відповіді лише від свого джерела. Тому `evil.example` не може просто зробити `fetch` ваших записів із вашими cookie й прочитати їх.

## CORS

**Cross-Origin Resource Sharing** — спосіб, яким сервер свідомо послаблює це правило. Браузер надсилає `Origin`, а сервер відповідає заголовками, що кажуть, кому можна читати:

```http
Access-Control-Allow-Origin: https://app.contoso.com
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST
Access-Control-Allow-Headers: Content-Type, Authorization
```

Для «непростих» запитів (тіла JSON, власні заголовки, `PUT`/`DELETE`) браузер спершу надсилає **попередній запит** `OPTIONS` (preflight) і лише потім справжній.

Помилки, що перетворюють CORS на діру:

- **повертати будь-який `Origin`** разом з `Allow-Credentials: true`: тепер кожен сайт може читати відповіді з cookie користувача;
- **дозволяти `null`** як джерело (його надсилають iframe у пісочниці й локальні файли);
- **перевірки суфікса чи підрядка**: `origin.endsWith("contoso.com")` пропускає `evilcontoso.com`;
- забувати, що CORS захищає **читання**, а не надсилання: CSRF можливий і без нього.

`Access-Control-Allow-Origin: *` не можна поєднувати з обліковими даними, тож це лише для публічних даних без cookie.

Де це налаштовують у стеку Microsoft: налаштування сайту **Power Pages** (`HTTP/Access-Control-Allow-Origin`, `HTTP/Access-Control-Allow-Credentials` та інші); налаштування CORS в **Azure Functions** і **API Management** для API ваших інтеграцій. Сам Web API Dataverse обробляє CORS для односторінкових застосунків із токенами OAuth; його ви не налаштовуєте.

## Cookie

```http
Set-Cookie: __Host-session=8c1f…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600
```

| Атрибут | Захищає від |
| --- | --- |
| `Secure` | надсилання cookie відкритим HTTP |
| `HttpOnly` | читання cookie з JavaScript (XSS краде сесію) |
| `SameSite=Lax` / `Strict` | надсилання з міжсайтовими запитами (CSRF) |
| префікс `__Host-` | вимагає `Secure`, `Path=/` і відсутності `Domain`, тож піддомен не може її перезаписати |
| короткий `Max-Age` | того, що викрадена cookie довго лишається чинною |

Уникайте `Domain=contoso.com` для сесійних cookie, якщо всі піддомени не однаково довірені: тоді один зламаний маркетинговий сайт на `promo.contoso.com` отримує сесію.

## Чек-лист заголовків безпеки

| Заголовок | Значення | Навіщо |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | відтепер лише HTTPS, без пониження |
| `Content-Security-Policy` | див. попередню лекцію | зупиняє XSS, керує вбудовуванням у фрейми |
| `X-Frame-Options` | `SAMEORIGIN` | clickjacking, для старих браузерів |
| `X-Content-Type-Options` | `nosniff` | браузер довіряє `Content-Type`, а не вгадує; завантажене «зображення» не виконається як скрипт |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | повні URL (з id записів чи токенами) не витікають на інші сайти |
| `Permissions-Policy` | `camera=(), geolocation=()` | функції, якими сторінка не користується, вимкнені |
| `Cache-Control` | `no-store` на сторінках з особистими даними | спільні комп'ютери й проксі не зберігають копій |

Dynamics 365 і Power Pages ставлять частину з них за вас; перевіряйте справжні відповіді в інструментах розробника браузера, а не припускайте. У Power Pages заголовки можна додати чи перевизначити налаштуваннями сайту `HTTP/<назва-заголовка>`.
