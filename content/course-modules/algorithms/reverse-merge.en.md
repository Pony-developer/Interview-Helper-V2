The program has a singly linked `Node` class and two helpers: `Build(1, 2, 3)` makes a list, `Show(head)` prints it.

Write three methods. None of them may create new nodes except a dummy head; they rearrange the existing ones.

1. `Reverse(head)`: reverse the list iteratively with `prev`, `cur` and `next`. Return the new head. An empty list stays empty.
2. `MergeSorted(a, b)`: both lists are sorted; merge them into one sorted list. Use a dummy node and a `tail` pointer, always attach the smaller head, and attach whatever is left at the end.
3. `RemoveNthFromEnd(head, n)`: remove the n-th node from the end (`n = 1` is the last) in **one pass**. Put a dummy node in front of the head, move `fast` n steps ahead, then move `fast` and `slow` together until `fast.Next` is null: `slow` is right before the node to remove. The dummy handles removing the head itself.

## Expected output

```text
5 -> 4 -> 3 -> 2 -> 1
7 | (empty)
1 -> 2 -> 3 -> 3 -> 5 -> 6 -> 7
4 -> 8 | (empty)
1 -> 2 -> 3 -> 5
2 -> 3
(empty)
```
