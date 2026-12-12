Write `parseCsv(text)`, which returns an array of objects with the header row as keys.

- Fields are separated by commas, rows by `\n` or `\r\n`; an empty last line is ignored.
- A field in double quotes may contain commas, line breaks and doubled quotes `""`, which mean one `"`.
- Numbers stay strings: the format doesn't say what is a number.

Go through the text character by character, remembering whether you're inside quotes.

## Expected output

```text
[
  { name: 'Ann', city: 'Kyiv, Ukraine', note: 'ok' },
  { name: 'Bohdan "Bo"', city: 'Lviv', note: 'two\nlines' },
  { name: 'Eva', city: '', note: '' }
]
[ { a: '1', b: '2' } ]
```
