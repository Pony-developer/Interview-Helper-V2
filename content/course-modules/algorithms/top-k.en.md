Three heap patterns. A generic `Heap<T>` is ready: it's a min-heap ordered by the `Comparison<T>` you pass; reverse the comparison for a max-heap.

1. `KthLargest(a, k)`: keep a **min-heap of at most k** elements: push each number and pop when the heap has `k + 1`. The top is the answer. O(n log k): the last test has a million numbers.
2. `TopWords(words, k)`: the `k` most frequent words, most frequent first, ties in **alphabetical** order. Count the words in a dictionary, then keep a heap of the k best whose top is the "worst" of them: the lowest count, and for equal counts the alphabetically **last** word (`string.CompareOrdinal(y, x)`). Pop everything and reverse.
3. `MergeSorted(arrays)`: merge k sorted arrays. Push `{ value, arrayIndex, elementIndex }` for the first element of each non-empty array into a heap ordered by value; pop the smallest, add it to the result, and push the next element of the same array.

## Expected output

```text
5 4 7
999990
a,the,is
i,love
1 1 2 3 4 4 5 6
0
```
