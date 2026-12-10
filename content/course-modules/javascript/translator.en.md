Write `createTranslator(messages, lang, fallback)`. It returns `t(key, params = {})`:

- takes the text in `lang`, if there isn't one, in `fallback`, and if there isn't one there either, returns the key itself;
- replaces `{name}` with `params.name`; an unknown parameter stays as it is;
- if the text is an object, it holds plural forms: choose one with `Intl.PluralRules` by `params.count`, using the rules of the language **where the text was found**.

## Expected output

```text
Привіт, Оля! Оля, ти тут?
0 файлів, 1 файл, 2 файли, 5 файлів, 11 файлів, 21 файл, 22 файли, 1.5 файлу
Bye, Ann {what}
2 days | 1 day
missing.key
```
