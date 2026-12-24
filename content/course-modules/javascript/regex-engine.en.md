To write fast and correct patterns you need to know how they are executed. The engine goes through the string from left to right and **tries**: if something fails, it steps back and tries another way. This is **backtracking**.

## A greedy quantifier step by step

We look for `/".+"/` in the string `a "b" c "d" e`:

1. `"` is found.
2. `.+` takes **everything to the end of the line**.
3. Now a `"` is needed, but the string is over. The engine gives characters back one by one.
4. The last `"` fits. The match is `"b" c "d"`.

The lazy `/".+?"/` works the other way round: it takes as little as possible and adds one character at a time. The match is `"b"`. The best version never steps back at all: `/"[^"]+"/`.

```js
const s = 'a "b" c "d" e';
console.log(s.match(/".+"/)[0], s.match(/".+?"/)[0], s.match(/"[^"]+"/g));
// "b" c "d" "b" [ '"b"', '"d"' ]
```

## Catastrophic backtracking

```js
const bad = /^(\d+)*$/;
```

For a string of 30 digits with the letter `z` at the end the pattern doesn't match. But before giving up the engine will try **every way** of splitting the digits into groups: `(123)`, `(12)(3)`, `(1)(23)`, `(1)(2)(3)`… There are about 2³⁰ of them. The page freezes, and a Node server stops answering everybody. This attack is called **ReDoS**.

Signs of danger:

| Pattern | Why it is bad |
| --- | --- |
| `(a+)+`, `(a*)*` | a quantifier inside a quantifier |
| `(a\|a?)+`, `(\w\|\d)+` | branches that match the same character |
| `\s*,?\s*` in a repetition | two neighbouring quantifiers share the same spaces |

How to fix it:

1. Remove the ambiguity: `/^\d*$/` instead of `/^(\d+)*$/`; `/^\w+(\s\w+)*$/` instead of `/^(\w+\s?)*$/`. Now each character can be read in only one way.
2. Limit the length of the input before testing it.
3. For other people's patterns on a server take an engine without backtracking (RE2).

```js
const good = /^\w+(\s\w+)*$/;
console.log(good.test("one two three"), good.test("a".repeat(5000) + "!")); // true false
```

## The sticky flag y

`g` looks for a match **from** the position `lastIndex` onwards, `y` **exactly at** that position. A lexer needs the second one: no character may be skipped.

```js
function tokenize(code) {
  const re = /\s*(?:(\d+)|([a-z]+)|([-+*\/=]))/y;
  const tokens = [];
  while (re.lastIndex < code.length) {
    const at = re.lastIndex;
    const m = re.exec(code);
    if (!m) throw new SyntaxError(`unexpected character at ${at}`);
    tokens.push(m[1] ?? m[2] ?? m[3]);
  }
  return tokens;
}
console.log(tokenize("x = 12 + y")); // [ 'x', '=', '12', '+', 'y' ]
```

After a failure `exec` resets `lastIndex` to 0, so the position was saved beforehand.

## Multiline mode

Without `m` the anchors `^` and `$` mean the edges of the **whole** text, with `m` the edges of each line:

```js
const log = "10 ok\n20 fail\n30 ok";
console.log(log.match(/^\d+/g), log.match(/^\d+/gm)); // [ '10' ] [ '10', '20', '30' ]
```

## See for yourself

Sites such as regex101 show the engine's steps and count them. If the number of steps doubles with every new character of input, you are looking at catastrophic backtracking.

Read more: [Catastrophic backtracking](https://javascript.info/regexp-catastrophic-backtracking).
