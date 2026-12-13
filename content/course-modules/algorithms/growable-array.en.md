`GrowableArray` is a tiny `List<int>`: it keeps the numbers in an `int[]` and makes it bigger when it's full. It also counts `Copies`: how many elements were copied while growing.

The starter grows the array **by one slot** at a time, so every `Add` copies everything: n adds make about n²/2 copies.

Change `Add` so the array **doubles** when it's full (`items.Length * 2`). Copy the old elements with a loop or `Array.Copy`, add their number to `Copies`, and replace `items`.

Look at the output: for every `n`, the number of copies stays **below 2n**. That's the amortized O(1) of `List<T>.Add`: the rare expensive copies are paid for by the many cheap writes.

## Expected output

```text
n=1 capacity=1 copies=0 last=0
n=10 capacity=16 copies=15 last=18
n=1000 capacity=1024 copies=1023 last=1998
n=20000 capacity=32768 copies=32767 last=39998
```
