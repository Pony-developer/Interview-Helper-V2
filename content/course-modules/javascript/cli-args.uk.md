Напишіть `parseArgs(argv)`, яка повертає `{ options, files }`:

- `--name=value` і `--name value` дають рядок;
- `--flag` без значення (далі щось на `-` або кінець) дає `true`, `--no-flag` — `false`;
- `-abc` дає три прапорці `a`, `b` і `c`;
- повторений параметр збирає значення в масив;
- після `--` усе є файлами; решта — теж файли.

## Очікуваний вивід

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
