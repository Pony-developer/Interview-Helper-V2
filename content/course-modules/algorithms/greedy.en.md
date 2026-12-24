A **greedy** algorithm builds the answer step by step, always taking the option that looks best **right now**, and never goes back. When it works, it's the simplest and fastest solution, often just "sort, then one pass". The catch: it only works when you can show that the local choice never ruins the global answer.

## A greedy that works: the most meetings

You can attend one meeting at a time. Which ones should you pick to attend as many as possible?

- "The shortest meeting first"? A short meeting can overlap two long ones that don't overlap each other.
- "The one that starts first"? A meeting at 8:00 that lasts all day blocks everything.
- **"The one that ends first"**: it leaves the most time for everything else.

```csharp
int count = 0, freeAt = int.MinValue;
foreach (var m in meetings.OrderBy(m => m.End))
{
    if (m.Start < freeAt) continue;     // overlaps the last chosen meeting
    count++;
    freeAt = m.End;
}
```

O(n log n). **Why it's right (the exchange argument):** take any optimal schedule. Its first meeting ends no earlier than the meeting that ends first overall, so swap that one in: nothing else is affected, the count stays the same. Repeat for the rest. The greedy schedule is therefore as good as any optimal one.

## A greedy that fails: making change

"Take the biggest coin that fits" gives the fewest coins for euros or hryvnias. With coins `{1, 3, 4}` and amount 6 it takes 4 + 1 + 1 (three coins) while 3 + 3 (two) exists; with coins `{4, 7}` and amount 8 it takes 7 and gets stuck, though 4 + 4 works. The general problem needs **dynamic programming** (next modules). That's the lesson: always test a greedy idea against small tricky cases before trusting it.

## Recognising greedy problems

- The problem asks for a maximum or minimum and you can **sort** by something meaningful (end time, deadline, ratio, size).
- Choosing one item doesn't change the value of the other items, only which ones are still available.
- A small example where "the obvious best choice" fails means it's DP, not greedy.

## Classic greedy problems

| Problem | Greedy choice |
| --- | --- |
| most non-overlapping intervals / fewest to remove | sort by end, take what fits |
| fewest arrows to burst balloons | sort by end, shoot at the end of the first, skip all it hits |
| jump game (can you reach the end?) | track the farthest reachable index |
| jump game II (fewest jumps) | BFS by ranges: each jump extends to the farthest index reachable from the current range |
| gas station | if the tank goes negative at i, no start before i works: start at i + 1 (possible only if the total gas covers the total cost) |
| assign cookies | sort both; give the smallest sufficient cookie to the least greedy child |
| task scheduler with cooldown | the most frequent task decides: (max − 1) · (n + 1) + (tasks with that count), but never less than the number of tasks |
| fractional knapsack | take by value / weight ratio (the 0/1 version needs DP) |
| Huffman coding | repeatedly merge the two least frequent symbols (a heap) |
| Dijkstra, Prim, Kruskal | greedy on graphs; Prim and Kruskal are proven by the cut property, Dijkstra by the weights being non-negative |
| reorganize a string / "no two equal neighbours" | always place the most frequent remaining letter |

## Greedy plus a heap

When "the best choice right now" changes as you go, keep candidates in a priority queue: the maximum number of courses with deadlines (drop the longest course when you run late), IPO / maximum capital, connecting ropes with minimum cost, the minimum refuelling stops.
