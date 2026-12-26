For an AI engineer the main data isn't numbers but texts: messages, documents, logs of conversations. pandas has a set of methods for them in `.str`, which work on the whole column and skip the gaps.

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

`extract` takes the part in brackets of a regular expression. In filters write `na=False`, so that a gap means "no".

## How much to clean

It depends on who will read the text.

**For counting words** and for simple classifiers texts were cleaned hard: small letters, no punctuation, no "stop words" such as "the" and "not", word endings cut off.

**For language models and embeddings** don't do this. They learned from ordinary texts, and the letter case, punctuation and the word "not" carry meaning. Remove only what isn't text:

- HTML tags and codes such as `&nbsp;`;
- repeated headers, footers and signatures;
- extra spaces and invisible characters;
- full and nearly full copies;
- **personal data**.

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

A regular expression is fine for simple fragments. For whole web pages take a parser: Beautiful Soup or trafilatura, which also separates the article from the menu.

## Characters that look alike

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

The same letter may be written as one character or as two. **NFC** brings them to one form; **NFKC** also replaces special forms, such as a no-break space, with ordinary ones. A Latin "i" in a Ukrainian word isn't fixed by it: look for mixed alphabets separately. Texts from PDF files and from phones are full of such surprises.

## Personal data

Names, phones, addresses and card numbers must not get into training sets, logs and requests to someone else's API without need. What has a fixed form can be replaced by a regular expression:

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

A mark is better than emptiness: the model understands that a phone number was there. Names and addresses aren't caught by expressions; for them there are special models and libraries, such as Presidio. And no method finds everything, so check a sample by eye and take only the data that you need.

## Look at the result

After each step compare: how many texts are left, how the lengths have changed, what a dozen random ones look like **before and after**. A greedy expression can quietly eat half of a message.
