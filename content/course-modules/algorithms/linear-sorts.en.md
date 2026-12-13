Comparison sorts can't beat O(n log n). But if the keys are **small integers** (or can be split into small integer digits), you can sort in **linear time** by using the key as an array index.

## Counting sort

Keys between 0 and k − 1: count how many times each key occurs, then turn the counts into **starting positions**, and place every element at its key's next free position.

```csharp
static Person[] SortByAge(Person[] people)          // ages 0..120
{
    var start = new int[122];
    foreach (var p in people) start[p.Age + 1]++;    // count, shifted by one
    for (int i = 1; i < start.Length; i++)
        start[i] += start[i - 1];                    // prefix sums: start[age] = first slot for that age
    var result = new Person[people.Length];
    foreach (var p in people)
        result[start[p.Age]++] = p;                  // left to right: stable
    return result;
}
```

- O(n + k) time, O(n + k) memory.
- **Stable** if you place elements in their original order. That's what makes it usable inside radix sort.
- Only sensible when k is not much bigger than n: sorting 10 numbers in the range 0..10⁹ with a billion counters is absurd.
- If you only need the sorted **values** (not the records), just output each key `count[key]` times.

## Radix sort

Sort numbers **digit by digit**, starting from the least significant digit (LSD), using a stable counting sort for each digit:

```text
input      by 1s      by 10s     by 100s
170        170        802        2
45         90         2          24
75         802        24         45
90         2          45         66
802        24         66         75
24         45         170        90
2          75         75         170
66         66         90         802
```

Why does it work? After sorting by the tens, numbers with the same tens digit are still ordered by their units, **because the sort is stable**. Each pass keeps the order of the previous ones as a tie-breaker.

- O(d · (n + b)) for d digits in base b. For 32-bit ints in base 256: 4 passes, effectively linear.
- Strings of equal length can be radix-sorted character by character too (that's how suffix arrays are built).
- Negative numbers need an extra step (flip the sign bit, or sort negatives and positives separately).

## Bucket sort

Spread values that are **uniformly distributed** over a range into n buckets, sort each bucket (usually with insertion sort), and concatenate. O(n) on average for uniform data, O(n²) if everything falls into one bucket.

Bucket thinking is useful beyond sorting: **"top k frequent elements"** in O(n) puts each element into a bucket by its frequency (frequencies are at most n), then reads the buckets from the highest.

## When to use which

| Data | Choice |
| --- | --- |
| anything, general purpose | the built-in sort (introsort / TimSort) |
| need stability | `OrderBy`, merge sort, TimSort |
| small integer range (ages, scores, ratings 1–5) | counting sort |
| many fixed-width integers or strings | radix sort |
| uniformly distributed floats | bucket sort |
| almost sorted | insertion sort, TimSort |
| too big for memory | external merge sort |
| only the k smallest / the median | quickselect or a heap, not a full sort |
