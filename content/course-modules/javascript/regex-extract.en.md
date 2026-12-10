Write three functions with regular expressions:

- `getTags(text)`: all hashtags without `#`, in any alphabet (letters, digits and `_`);
- `maskCards(text)`: card numbers (four groups of four digits, separated by a space or a dash, or not at all) become `**** 3456`, keeping the last four digits;
- `parseQuery(url)`: an object of query parameters, decoded with `decodeURIComponent`.

## Expected output

```text
[ 'JavaScript', 'регулярні_вирази', 'es6' ]
[]
Pay **** 3456 or **** 4444, call 12345
{ q: 'hello world', page: '2' }
{}
```
