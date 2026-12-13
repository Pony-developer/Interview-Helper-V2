Four techniques solve almost every linked-list interview problem.

## 1. The dummy head

When the head may be removed or replaced, put a fake node in front of it. Every real node now has a predecessor, so there are no special cases, and the answer is `dummy.Next`.

```csharp
// Remove every node with the given value
static Node RemoveAll(Node head, int value)
{
    var dummy = new Node(0, head);
    var prev = dummy;
    while (prev.Next != null)
    {
        if (prev.Next.Value == value) prev.Next = prev.Next.Next;   // skip it
        else prev = prev.Next;
    }
    return dummy.Next;
}
```

Merging lists, partitioning around a value, adding two numbers stored as lists: all use a dummy head and a `tail` pointer that you append to.

## 2. Iterative reversal

The most common building block. Three references walk the list, turning each arrow around:

```csharp
Node prev = null, cur = head;
while (cur != null)
{
    var next = cur.Next;   // 1. remember the rest
    cur.Next = prev;       // 2. turn the arrow
    prev = cur;            // 3. step forward
    cur = next;
}
return prev;               // the old tail is the new head
```

```text
null <- 1    2 -> 3 -> null        prev=1, cur=2
null <- 1 <- 2    3 -> null        prev=2, cur=3
null <- 1 <- 2 <- 3                prev=3, cur=null
```

Variants: reverse a sub-range `[m, n]`, reverse in groups of k, check a palindrome by reversing the second half.

## 3. Fast and slow pointers

`slow` moves one step, `fast` moves two.

- **Middle:** when `fast` reaches the end, `slow` is in the middle.
- **Cycle detection (Floyd):** if there is a loop, `fast` enters it and laps `slow`; they meet. If `fast` hits `null`, there's no cycle. O(n) time, O(1) memory, unlike a `HashSet` of visited nodes.
- **Where the cycle starts:** after they meet, move one pointer back to the head and advance both one step at a time; they meet at the start of the cycle.

Why does the last trick work? Let `a` be the distance from the head to the cycle start, `b` from the start to the meeting point, and `c` the cycle length. `slow` walked `a + b`, `fast` walked `2(a + b)`, and the difference is a whole number of laps: `a + b = k·c`. So `a = k·c − b`: walking `a` steps from the meeting point lands exactly on the cycle start.

```csharp
Node slow = head, fast = head;
while (fast != null && fast.Next != null)
{
    slow = slow.Next;
    fast = fast.Next.Next;
    if (slow == fast)
    {
        var p = head;
        while (p != slow) { p = p.Next; slow = slow.Next; }
        return p;          // the start of the cycle
    }
}
return null;               // no cycle
```

## 4. Two pointers with a gap

To find the **k-th node from the end** in one pass, move `fast` k steps ahead, then move both until `fast` reaches the end. With a dummy head, `slow` stops just *before* the target, which is exactly what you need to remove it.

To find where **two lists intersect**, walk both; when a pointer reaches the end, jump it to the other list's head. After at most `lenA + lenB` steps they meet at the intersection (or both become `null`).

## Checklist for list code

- Did I save `Next` before changing it?
- Does the loop condition protect every `.Next` I dereference?
- What happens with 0, 1 and 2 nodes?
- Did I return the right head (`dummy.Next`, `prev`)?
- Did I accidentally create a cycle (forgot to set the new tail's `Next = null`)?
