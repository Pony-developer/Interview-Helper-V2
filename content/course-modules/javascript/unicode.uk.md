## Рядок складається з 16-бітних одиниць

JavaScript зберігає текст у UTF-16. Звичайні символи займають одну 16-бітну одиницю, а емодзі та рідкісні знаки — дві (**сурогатну пару**). `length`, `[]` і `slice` рахують одиниці, а не видимі символи.

```js
console.log("a".length);       // 1
console.log("😀".length);      // 2
console.log("😀"[0]);          // half of a character: garbage
console.log([..."😀a"].length); // 2: the iterator keeps pairs together
```

`for...of`, spread і `Array.from` ідуть цілими кодовими точками. Користуйтеся ними, коли перевертаєте чи обрізаєте текст, введений людьми.

## Один видимий символ, кілька кодових точок

```js
const family = "👨‍👩‍👧";
console.log(family.length);       // 8
console.log([...family].length);  // 5
const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
console.log([...seg.segment(family)].length); // 1
```

Три емодзі, з'єднані невидимим «з'єднувачем», малюються як одне. Те, що бачить людина, рахує лише `Intl.Segmenter`.

## Вигляд той самий, коди різні

`"й"` може бути одним символом або `"и"` з комбінівним знаком. Вигляд однаковий, але вони не рівні, тож перед порівнянням нормалізуйте:

```js
const a = "\u0439";        // й
const b = "\u0438\u0306";  // и + breve
console.log(a === b, a === b.normalize("NFC")); // false true
```

## Сортування й форматування для людей

Звичайне порівняння йде за кодами символів, тож `"і"` та `"ї"` опиняються після `"я"`. `Intl` знає правила кожної мови:

```js
console.log(["яблуко", "їжак", "аґрус"].sort());
// [ 'аґрус', 'яблуко', 'їжак' ]
console.log(["яблуко", "їжак", "аґрус"].sort(new Intl.Collator("uk").compare));
// [ 'аґрус', 'їжак', 'яблуко' ]
console.log(new Intl.PluralRules("uk").select(3)); // few
```

`Intl.NumberFormat`, `Intl.DateTimeFormat` та `Intl.RelativeTimeFormat` форматують гроші, дати й «3 дні тому» без бібліотек.
