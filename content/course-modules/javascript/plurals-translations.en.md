## "1 items" is a bug

English has two plural forms. Ukrainian has three for whole numbers and a fourth for fractions:

| Form | Numbers | Example |
| --- | --- | --- |
| `one` | 1, 21, 31, 101… | 1 файл |
| `few` | 2–4, 22–24… | 3 файли |
| `many` | 0, 5–20, 25–30… | 5 файлів |
| `other` | fractions | 1,5 файлу |

Note 11–14: they are `many`, although they end in 1–4. Writing such conditions by hand is a classic source of mistakes, and Arabic has six forms. Let the engine choose:

```js
const rules = new Intl.PluralRules("uk");
const forms = { one: "файл", few: "файли", many: "файлів", other: "файлу" };
const files = (n) => `${n} ${forms[rules.select(n)]}`;
console.log([1, 3, 5, 11, 21, 1.5].map(files).join(", "));
// 1 файл, 3 файли, 5 файлів, 11 файлів, 21 файл, 1.5 файлу
```

## Keep texts apart from code

A translated application keeps its texts in dictionaries, one per language, and the code mentions only **keys**:

```js
const messages = {
  en: { "cart.empty": "Your cart is empty", greet: "Hi, {name}!" },
  uk: { "cart.empty": "Кошик порожній", greet: "Привіт, {name}!" },
};
```

Good habits:

- **Whole sentences**, not pieces. `t("you have") + n + t("messages")` can't be translated: word order differs.
- **Names in braces** rather than `%s`: a translator sees what will be there.
- **A fallback**: if there is no translation, take the main language, and if that is missing too, show the key.
- Leave room: German and Ukrainian texts are often a third longer than English ones.

## How to choose the language

In order: what the user chose → the address (`/uk/...`) → `navigator.languages` → the default. Remember the choice, and set `<html lang="uk">`: screen readers, hyphenation and spell-checkers rely on it.
