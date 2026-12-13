Two pointers turn many O(n²) "check every pair" solutions into a single O(n) pass. There are two main shapes.

## 1. From both ends towards the middle

The pointers start at the first and the last element and move towards each other.

**A pair with a given sum in a sorted array:**

```csharp
int i = 0, j = a.Length - 1;
while (i < j)
{
    int sum = a[i] + a[j];
    if (sum == target) return (i, j);
    if (sum < target) i++;     // need more: only moving i right can increase the sum
    else j--;                  // need less
}
```

Why is no pair missed? If `a[i] + a[j] < target`, then `a[i]` plus *anything* left of `j` is even smaller, so `a[i]` can't be in any pair: drop it. The same reasoning works for `j`. Each step discards one element, so at most n steps.

Other problems of this shape:

- **Is it a palindrome?** Compare `s[i]` and `s[j]`, move both inwards.
- **Reverse an array** in place.
- **Container with most water:** the area is limited by the shorter wall, so move the shorter one.
- **3Sum:** sort, fix the first number, then run the two-pointer pair search on the rest: O(n²) instead of O(n³).

## 2. Both in the same direction (read / write)

A fast `read` pointer scans every element; a slow `write` pointer marks where the next kept element goes.

**Remove duplicates from a sorted array in place:**

```csharp
int write = 1;
for (int read = 1; read < a.Length; read++)
    if (a[read] != a[write - 1])
        a[write++] = a[read];
return write;            // a[0..write) now holds the unique values
```

The same template removes all zeros, all values equal to `x`, or moves zeros to the end: O(n) time, O(1) memory, and no `List.RemoveAt` (which would be O(n) each time).

**Merge two sorted arrays:** one pointer per array, always take the smaller head. This is the heart of merge sort.

```csharp
int i = 0, j = 0;
var result = new List<int>();
while (i < a.Length && j < b.Length)
    result.Add(a[i] <= b[j] ? a[i++] : b[j++]);
while (i < a.Length) result.Add(a[i++]);
while (j < b.Length) result.Add(b[j++]);
```

## 3. Fast and slow pointers

One pointer moves one step, the other two. You'll meet it in linked lists: finding the middle, detecting a cycle. On arrays, the same idea finds a duplicate in an array whose values are indexes into itself.

## How to recognise a two-pointer problem

- The input is **sorted**, or sorting doesn't hurt the answer.
- You need a **pair or triple** with some property.
- You must work **in place** with O(1) memory.
- The answer is a **contiguous** part of an array or string (that's the sliding window, next lecture, a two-pointer variant).
