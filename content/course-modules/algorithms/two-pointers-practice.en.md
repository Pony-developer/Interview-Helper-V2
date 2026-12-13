Write three methods, each with **two pointers** and O(1) extra memory.

1. `IsPalindrome(s)`: does `s` read the same both ways, looking only at letters and digits and ignoring case? Start one pointer at each end, skip characters that aren't `char.IsLetterOrDigit`, compare with `char.ToLowerInvariant`. An empty string is a palindrome.
2. `RemoveDuplicates(a)`: `a` is **sorted**. Move the unique values to the front, in their order, and return how many there are. Use a `write` index and a `read` index; don't create another array.
3. `PairInSorted(a, target)`: `a` is **sorted**. Return the positions `{ i, j }` (`i < j`) of two numbers that add up to `target`, or `{ -1, -1 }`. Move the left pointer when the sum is too small and the right one when it's too large.

## Expected output

```text
"A man, a plan, a canal: Panama" -> True
"race a car" -> False
"" -> True
"No 'x' in Nixon" -> True
"ab" -> False
5: 1,2,3,7,9
0 1
2,4
0,2
-1,-1
```
