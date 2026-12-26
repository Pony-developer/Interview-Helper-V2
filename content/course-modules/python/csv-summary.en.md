An evaluation wrote one row per answer: the model, the question and a score. Write `summarize(source, target)`, which makes a second CSV file with the columns `model`, `runs` and `average`:

- one row per model, sorted by name;
- `average` has two decimals;
- a row without a score (the run failed) doesn't count.

One question contains a comma inside quotes, so `line.split(",")` won't do. By default `csv.writer` ends lines with `\r\n`; pass `lineterminator="\n"`.

## Expected output

```text
model,runs,average
large,1,0.90
small,2,0.65
```
