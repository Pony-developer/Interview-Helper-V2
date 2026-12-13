Three problems for the **fast and slow pointers**. All of them use O(1) extra memory: no `HashSet`, no arrays.

1. `Middle(head)`: `slow` steps once, `fast` twice; when `fast` can't step anymore, `slow` is the middle. For an even length it returns the **second** middle node (`4` in `1..6`).
2. `CycleStart(head)`: the list may loop back on itself (the program makes `-4` point back at `2`). Run Floyd's algorithm; if the pointers meet, move one of them back to the head and advance both one step at a time: they meet where the cycle starts. Return `null` if `fast` reaches the end.
3. `IsPalindrome(head)`: find the middle, reverse the second half with the ready-made `Reverse`, and compare the two halves node by node. (It's fine that the list is changed afterwards; in production you'd reverse it back.)

## Expected output

```text
3 4 8
cycle at 2
1
no cycle
[1,2,2,1] True
[1,2,3,2,1] True
[1,2] False
[] True
[5] True
```
