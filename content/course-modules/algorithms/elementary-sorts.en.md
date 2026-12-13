Write two O(n²) sorts by hand, and see when the "slow" one is actually fast. The starter just calls `Array.Sort` and reports no work at all.

1. `InsertionSort(a)`: for each `i` from 1, take `x = a[i]` and shift every bigger element of the sorted prefix one slot to the right, then put `x` into the gap. Count every single shift and return the total. The number of shifts equals the number of **inversions** in the input.
2. `SelectionSort(a)`: for each position `i`, find the index of the minimum of `a[i..]` and swap it into position `i`. Count only the swaps where the minimum wasn't already at `i`.

The last line sorts 100 000 numbers that are already sorted except for 100 swapped neighbours. Insertion sort does only 100 shifts there.

## Expected output

```text
1,2,3,4,5,6 shifts=9 | 1,2,3,4,5,6 swaps=3
1,2,3,4,5 shifts=0 | 1,2,3,4,5 swaps=0
1,2,3,4,5 shifts=10 | 1,2,3,4,5 swaps=2
 shifts=0 |  swaps=0
almost sorted: shifts=100 sorted=True
```
