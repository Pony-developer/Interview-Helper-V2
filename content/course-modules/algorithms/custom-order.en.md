Two sorts where the hard part is the **comparison**.

1. `SortFiles(files)`: sort like a file manager: folders before files; then by size, largest first; then by name, A to Z, ignoring case. Write one `Comparison<FileEntry>` for `files.Sort`: check the keys in order and return as soon as one of them differs. Use `CompareTo` for numbers and `string.Compare(..., StringComparison.OrdinalIgnoreCase)` for names.
2. `LargestNumber(numbers)`: arrange the numbers so that, written one after another, they form the largest number, and return it as a string. Sorting by value fails (`[10, 2]` must give `210`), and sorting as strings fails too (`[3, 30]` must give `330`). Compare two strings `a` and `b` by which concatenation is bigger, `a + b` or `b + a` (`string.CompareOrdinal` works since both have the same length). If the result starts with `0`, all numbers were zeros: return `"0"`.

## Expected output

```text
Build docs src archive.zip Photo.jpg a.txt notes.txt
210
9534330
0
12121
9609938824824769735703560743981399
```
