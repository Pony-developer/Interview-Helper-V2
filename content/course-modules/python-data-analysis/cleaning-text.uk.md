Для ШІ-інженера головні дані — не числа, а тексти: повідомлення, документи, журнали розмов. У pandas для них є набір методів у `.str`, які працюють з усім стовпцем і пропускають порожнє.

```python
import pandas as pd

s = pd.Series(["Order #1207: not delivered", "order #88 - thanks!", None])
print(s.str.lower().str.contains("order").tolist())
print(s.str.extract(r"#(\d+)")[0].tolist())
print(s.str.len().tolist(), s.str.split().str.len().tolist())
print(s.str.contains("thanks", na=False).tolist())
```

```text
[True, True, False]
['1207', '88', nan]
[26.0, 19.0, nan] [4.0, 4.0, nan]
[False, True, False]
```

`extract` бере частину регулярного виразу в дужках. У фільтрах пишіть `na=False`, щоб пропуск означав «ні».

## Наскільки чистити

Залежить від того, хто читатиме текст.

**Для підрахунку слів** і простих класифікаторів тексти чистили жорстко: малі літери, без розділових знаків, без «стоп-слів» на кшталт «і» та «не», з відрізаними закінченнями.

**Для мовних моделей та ембедингів** так не робіть. Вони вчилися на звичайних текстах, а регістр, розділові знаки й слово «не» мають значення. Прибирайте лише те, що не є текстом:

- теги HTML і коди на кшталт `&nbsp;`;
- повторювані шапки, нижні колонтитули та підписи;
- зайві пробіли й невидимі символи;
- повні та майже повні копії;
- **персональні дані**.

```python
import html
import pandas as pd

raw = pd.Series(["<p>It&#39;s   broken&nbsp;again</p>", "<b>Thanks</b><br>Ivan"])
clean = (
    raw.str.replace(r"<[^>]+>", " ", regex=True)
    .map(html.unescape)
    .str.normalize("NFKC")
    .str.replace(r"\s+", " ", regex=True)
    .str.strip()
)
print(clean.tolist())
```

```text
["It's broken again", 'Thanks Ivan']
```

Регулярний вираз годиться для простих фрагментів. Для цілих вебсторінок беріть парсер: Beautiful Soup або trafilatura, яка ще й відділяє статтю від меню.

## Схожі символи

```python
import unicodedata

a, b = "naïve café", unicodedata.normalize("NFD", "naïve café")
print(a == b, len(a), len(b), unicodedata.normalize("NFC", b) == a)

latin, cyrillic = "i", "і"
print(latin == cyrillic, unicodedata.name(latin), "|", unicodedata.name(cyrillic))
print(repr("100\u00a0USD"), repr(unicodedata.normalize("NFKC", "100\u00a0USD")))
```

```text
False 10 12 True
False LATIN SMALL LETTER I | CYRILLIC SMALL LETTER BYELORUSSIAN-UKRAINIAN I
'100\xa0USD' '100 USD'
```

Ту саму літеру можна записати одним символом або двома. **NFC** зводить їх до однієї форми; **NFKC** ще й замінює особливі форми, як-от нерозривний пробіл, на звичайні. Латинської «i» в українському слові це не виправить: змішані абетки шукайте окремо. Тексти з PDF і телефонів повні таких сюрпризів.

## Персональні дані

Імена, телефони, адреси й номери карток не мають без потреби потрапляти до навчальних наборів, журналів і запитів до чужого API. Те, що має сталу форму, можна замінити регулярним виразом:

```python
import pandas as pd

s = pd.Series(["Write to olha.b@mail.com or call +380 50 111 22 33", "order 1500, 20 pieces"])
masked = (
    s.str.replace(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "[EMAIL]", regex=True)
    .str.replace(r"\+\d[\d ()-]{8,}\d", "[PHONE]", regex=True)
)
print(masked.tolist())
```

```text
['Write to [EMAIL] or call [PHONE]', 'order 1500, 20 pieces']
```

Позначка краща за порожнечу: модель розуміє, що там був номер телефону. Імена та адреси виразами не спіймати; для них є спеціальні моделі й бібліотеки, як-от Presidio. І жоден метод не знаходить усього, тож перевіряйте вибірку очима й беріть лише ті дані, які потрібні.

## Подивіться на результат

Після кожного кроку порівнюйте: скільки текстів лишилося, як змінилися довжини, який вигляд має десяток випадкових **до й після**. Жадібний вираз може тихо з'їсти пів повідомлення.
