How many opportunities are open, won and lost, and what are they worth? Get it with one request and `$apply`:

```
$apply=groupby((column),aggregate(column with sum as alias,$count as alias))
```

Group by `statecode`; return the sum of `estimatedvalue` and the count, in this order. The aliases are up to you.
