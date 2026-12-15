HTML веб-ресурс виводить дані запису в чотирьох різних місцях. Напишіть чотири допоміжні функції, які йому потрібні.

- `html(s)` кодує текст для вмісту HTML і атрибутів у лапках: `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `'` → `&#x27;`. Кодуйте `&` правильно, навіть коли він стоїть першим.
- `js(s)` кодує текст для рядкового літерала JavaScript на сторінці: кожен символ, крім латинських літер, цифр, пробілу, коми й крапки, стає `\uXXXX` — 4 шістнадцяткові цифри його коду UTF-16 великими літерами (`<` → `\u003C`).
- `url(s)` кодує значення рядка запиту: саме це робить `encodeURIComponent`.
- `safeHref(s)` повертає посилання, безпечне для `href`: розберіть `s` через `new URL(s, "https://contoso.crm4.dynamics.com")` (щоб відносні шляхи розв'язувалися відносно організації) і поверніть його `href`, якщо протокол — `https:`, `http:` чи `mailto:`. Інакше, або якщо URL не вдається розібрати, поверніть `"about:blank"`. Парсер URL також переводить схему в нижній регістр і обрізає пробіли, тож `"  JaVaScRiPt:"` не прослизне.

## Очікуваний вивід

```text
html: <span title="&lt;img src=x onerror=alert(1)&gt;">&lt;img src=x onerror=alert(1)&gt;</span>
js:   var name = '\u003Cimg src\u003Dx onerror\u003Dalert\u00281\u0029\u003E';
url:  /search?q=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E
html: <span title="Tom &quot;the boss&quot; O&#x27;Neil">Tom &quot;the boss&quot; O&#x27;Neil</span>
js:   var name = 'Tom \u0022the boss\u0022 O\u0027Neil';
url:  /search?q=Tom%20%22the%20boss%22%20O'Neil
html: <span title="&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;">&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;</span>
js:   var name = '\u003C\u002Fscript\u003E\u003Cscript\u003Ealert\u00281\u0029\u003C\u002Fscript\u003E';
url:  /search?q=%3C%2Fscript%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E
html: <span title="a&amp;b=c d/é">a&amp;b=c d/é</span>
js:   var name = 'a\u0026b\u003Dc d\u002F\u00E9';
url:  /search?q=a%26b%3Dc%20d%2F%C3%A9
href: https://learn.microsoft.com/power-apps/
href: https://contoso.crm4.dynamics.com/main.aspx?etn=account&pagetype=entityrecord
href: about:blank
href: about:blank
href: about:blank
href: mailto:support@contoso.com
href: about:blank
```
