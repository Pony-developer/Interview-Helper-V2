A **sliding window** is a contiguous range `[left, right]` that moves along an array or a string. Instead of recomputing the answer for every range from scratch, you **update** it as one element enters on the right and one leaves on the left.

## Fixed size

"The largest sum of k consecutive elements":

```csharp
int sum = 0;
for (int i = 0; i < k; i++) sum += a[i];          // the first window
int best = sum;
for (int i = k; i < a.Length; i++)
{
    sum += a[i] - a[i - k];                         // a[i] enters, a[i - k] leaves
    best = Math.Max(best, sum);
}
```

O(n) instead of O(n·k). The same pattern works for averages, counts of vowels, "does any window of length k contain a duplicate", or anagram search (a count array of 26 letters per window).

## Variable size: the template

Most window problems ask for the **longest** or **shortest** range that satisfies a condition. The template:

```csharp
int left = 0;
for (int right = 0; right < n; right++)
{
    Add(a[right]);                       // grow the window to the right

    while (WindowIsInvalid())            // shrink from the left until it's valid again
        Remove(a[left++]);

    best = Math.Max(best, right - left + 1);   // the window [left, right] is valid here
}
```

For the **shortest** window, flip it: shrink *while the window is valid* and record the answer inside the `while`.

```csharp
// The shortest subarray with sum >= target (all numbers positive)
int left = 0, sum = 0, best = int.MaxValue;
for (int right = 0; right < a.Length; right++)
{
    sum += a[right];
    while (sum >= target)
    {
        best = Math.Min(best, right - left + 1);
        sum -= a[left++];
    }
}
```

Both pointers only move forward, so the total work is O(n), even though there's a `while` inside a `for`.

## What the window keeps

| Problem | State of the window |
| --- | --- |
| longest substring without repeats | `Dictionary<char, int>` of last positions, or a `HashSet<char>` |
| at most k distinct characters | `Dictionary<char, int>` of counts; `Count > k` means invalid |
| longest run of 1s after flipping at most k zeros | number of zeros in the window |
| minimum window containing all letters of `t` | counts needed vs counts present, and how many letters are satisfied |
| maximum in every window of size k | a **deque** of indexes in decreasing order (see the stacks and queues module) |

## The "jump" variant

For "longest substring without repeating characters", instead of shrinking one by one, remember where each character was seen last and jump `left` past it:

```csharp
var last = new Dictionary<char, int>();
int left = 0, best = 0;
for (int right = 0; right < s.Length; right++)
{
    int seen;
    if (last.TryGetValue(s[right], out seen) && seen >= left)
        left = seen + 1;                 // jump past the previous copy
    last[s[right]] = right;
    best = Math.Max(best, right - left + 1);
}
```

The `seen >= left` check matters: in `"abba"`, when we see the second `a`, its previous copy at 0 is already outside the window.

## When the window does NOT work

The window relies on **monotonicity**: growing the window can only make it "more invalid", shrinking can only make it "more valid". With negative numbers, "sum ≥ target" loses that property: adding a number may *decrease* the sum. Then use prefix sums (next lecture).
