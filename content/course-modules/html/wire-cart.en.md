```text
 Cart
 ┌──────────────────────────────────────────┐
 │ Nova tent      [ - ]  2  [ + ]   $298  × │
 │ Boots          [ - ]  1  [ + ]    $89  × │
 │ ──────────────────────────────────────── │
 │                      Total:  $387        │
 └──────────────────────────────────────────┘
 [ Checkout ]
```

A list of two items. Instead of `-` and `+`, one native number field per item is enough: from 1, named `Quantity: Nova tent`. The crosses are called `Remove Nova tent`. The total is an `<output>` (a script recalculates it). `Checkout` leads to `/checkout`.
