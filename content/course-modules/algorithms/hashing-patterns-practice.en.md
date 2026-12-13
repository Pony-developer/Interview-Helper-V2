Three problems, three hashing patterns.

1. `GroupAnagrams(words)`: group the words that are anagrams of each other. The **key** of a word is its letters sorted (`"tea"` → `"aet"`). Keep a `Dictionary<string, List<string>>` from key to group, and add each new group to the result list when it's created, so groups come out in the order of their first word.
2. `FirstUnique(s)`: the index of the first character that occurs exactly once, or −1. Two passes: count every character, then find the first with a count of 1.
3. `LongestConsecutive(a)`: the length of the longest run of consecutive integers, such as `1, 2, 3, 4` in `{ 100, 4, 200, 1, 3, 2 }`. It must be **O(n)**, without sorting: put all numbers into a `HashSet<int>`, and count a run only from a number `x` that has no `x − 1` in the set. The last test has 300 000 numbers.

## Expected output

```text
eat tea ate
tan nat
bat
0
0 2 -1 -1
4
9
0
300000
```
