## A string is made of 16-bit units

JavaScript stores text as UTF-16. Common characters take one 16-bit unit, but emoji and rare symbols take two (a **surrogate pair**). `length`, `[]` and `slice` count units, not visible characters.

```js
console.log("a".length);       // 1
console.log("😀".length);      // 2
console.log("😀"[0]);          // half of a character: garbage
console.log([..."😀a"].length); // 2: the iterator keeps pairs together
```

`for...of`, spread and `Array.from` walk by full code points. Use them when you reverse or cut text typed by people.

## One visible character, several code points

```js
const family = "👨‍👩‍👧";
console.log(family.length);       // 8
console.log([...family].length);  // 5
const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
console.log([...seg.segment(family)].length); // 1
```

Three emoji joined by an invisible "joiner" are drawn as one. Only `Intl.Segmenter` counts what a person sees.

## Same look, different codes

`"й"` can be one character or `"и"` plus a combining mark. They look the same but aren't equal, so normalise before comparing:

```js
const a = "\u0439";        // й
const b = "\u0438\u0306";  // и + breve
console.log(a === b, a === b.normalize("NFC")); // false true
```

## Sorting and formatting for people

Plain comparison uses character codes, so `"і"` and `"ї"` land after `"я"`. `Intl` knows each language's rules:

```js
console.log(["яблуко", "їжак", "аґрус"].sort());
// [ 'аґрус', 'яблуко', 'їжак' ]
console.log(["яблуко", "їжак", "аґрус"].sort(new Intl.Collator("uk").compare));
// [ 'аґрус', 'їжак', 'яблуко' ]
console.log(new Intl.PluralRules("uk").select(3)); // few
```

`Intl.NumberFormat`, `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` format money, dates and "3 days ago" without a library.
