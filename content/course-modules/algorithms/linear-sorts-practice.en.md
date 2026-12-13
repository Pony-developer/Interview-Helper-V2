Sort without comparing.

1. `SortByAge(people)`: a **stable counting sort** by age (0..120). Count the people of each age, turn the counts into starting positions with prefix sums, then place each person, left to right, at the next free slot of their age. People of the same age must keep their input order: Olena before Iryna, Taras before Marta. Don't use `OrderBy` or `Sort`.
2. `RadixSort(a)`: sort non-negative ints **digit by digit** from the units up, with a stable counting sort on each decimal digit (10 counters). Stop when the current power of ten is bigger than the maximum. Use `long` for the power of ten: `10¹⁰` doesn't fit in an `int`. Place elements from **right to left** when using the "end positions" form of the counts, so the pass stays stable. Return a new sorted array.

## Expected output

```text
Bohdan:19 Taras:25 Marta:25 Olena:34 Iryna:34 Petro:70
0
2,24,45,66,75,90,170,802
0,0,5,99,1000000
matches Array.Sort: True
```
