The function `report(users, orders)` is correct but O(users × orders): with 20 000 of each it makes hundreds of millions of steps. Rewrite it to run in O(users + orders). The check counts how many times order fields are read.

## Expected output

```text
{ name: 'u0', total: 43 } { name: 'u1', total: 44 } { name: 'u299', total: 0 }
9900
fast
```
