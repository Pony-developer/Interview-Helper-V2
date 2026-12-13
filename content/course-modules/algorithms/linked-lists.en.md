A linked list stores each element in its own **node**, together with a reference to the next node. The nodes can be anywhere in memory; the references chain them together.

```csharp
class Node
{
    public int Value;
    public Node Next;
    public Node(int value, Node next = null) { Value = value; Next = next; }
}

var head = new Node(1, new Node(2, new Node(3)));     // 1 -> 2 -> 3 -> null
for (var n = head; n != null; n = n.Next) Console.Write(n.Value + " ");
```

## Singly vs doubly linked

- **Singly linked**: each node knows only `Next`. Simple, small, and enough for stacks and many interview problems.
- **Doubly linked**: each node also knows `Prev`, so you can walk backwards and remove a node you hold in O(1). .NET's `LinkedList<T>` is doubly linked.
- **Circular**: the last node points back to the first. Useful for round-robin scheduling.

## Costs compared with an array

| Operation | Array / `List<T>` | Linked list |
| --- | --- | --- |
| access the k-th element | **O(1)** | O(k) |
| insert / remove at the front | O(n) | **O(1)** |
| insert / remove at the end | O(1) amortized | O(1) with a tail reference |
| insert / remove next to a node you hold | O(n) | **O(1)** |
| search for a value | O(n) | O(n) |
| memory per element | the value | value + 1 or 2 references + object header |
| cache friendliness | excellent | poor |

In practice, `List<T>` wins most real workloads because of the CPU cache, even where Big O favours the list. Linked lists shine when you **keep references to nodes** and splice them in and out: LRU caches, the free lists of memory allocators, undo histories, `LinkedHashMap`-like structures.

## `LinkedList<T>` in .NET

```csharp
var list = new LinkedList<string>();
var b = list.AddLast("b");          // returns the LinkedListNode<string>
list.AddFirst("a");
list.AddAfter(b, "c");              // a <-> b <-> c
list.Remove(b);                     // O(1): we hold the node
Console.WriteLine(string.Join(",", list));   // a,c
Console.WriteLine(list.First.Value + " " + list.Last.Value);
```

`Remove(value)` and `Contains(value)` are O(n): they search. There is no indexer.

## Interview lists are hand-made

Interview problems give you a bare `ListNode` with `val` and `next` and expect you to manipulate references. The rules that keep you out of trouble:

1. **Draw it.** Boxes and arrows, before and after. Most bugs are a lost reference.
2. **Save `next` before you overwrite it.** `var next = cur.Next; cur.Next = prev;`
3. **Check `null` before `.Next`.** Especially `fast.Next.Next`.
4. **Handle the edge cases:** an empty list, one node, two nodes, the operation at the head, the operation at the tail.
5. **Use a dummy head** when the head itself may change (next lecture).

## Recursion on lists

A list is a recursive structure: a node followed by a (shorter) list. Many operations have a neat recursive form:

```csharp
static int Length(Node n) => n == null ? 0 : 1 + Length(n.Next);

static Node Reverse(Node head)
{
    if (head == null || head.Next == null) return head;
    var newHead = Reverse(head.Next);   // reverse the rest
    head.Next.Next = head;              // the old second node now points back at head
    head.Next = null;
    return newHead;
}
```

But recursion uses O(n) stack: a 100 000-node list may overflow the stack. Prefer the iterative version in production and mention this in the interview.
