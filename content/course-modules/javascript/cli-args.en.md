Write `parseArgs(argv)`, which returns `{ options, files }`:

- `--name=value` and `--name value` give a string;
- `--flag` with no value (the next one starts with `-`, or it is the end) gives `true`, `--no-flag` gives `false`;
- `-abc` gives three flags `a`, `b` and `c`;
- a repeated option collects its values into an array;
- after `--`, everything is files; the rest are files too.

## Expected output

```text
{ options: { port: '8080', host: 'localhost' }, files: [ 'app.js' ] }
{ options: { v: true, f: true, color: false, watch: true }, files: [] }
{ options: { tag: [ 'a', 'b', 'c' ] }, files: [ 'one.txt' ] }
{
  options: { dry: true, out: 'dist' },
  files: [ '--not-an-option', '-x' ]
}
{ options: { url: 'http://x.ua/?a=b' }, files: [] }
```
