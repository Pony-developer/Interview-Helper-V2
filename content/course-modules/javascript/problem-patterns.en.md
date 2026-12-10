Interview tasks look endless, but there are about ten kinds. The skill is in recognising which one is in front of you.

| Words in the task | Try | Example |
| --- | --- | --- |
| "pair", "seen", "duplicates", "how many of each" | a hash map | two numbers with a given sum |
| "a substring / subarray", "the longest without…" | a sliding window | the longest without repeats |
| "sorted", "find the place" | binary search | the first version with a bug |
| "brackets", "undo", "nested" | a stack | balanced brackets |
| "intervals", "meetings" | sort by start, then sweep | merge periods |
| "the shortest path", "levels" | breadth-first search | a maze |
| "islands", "connected" | depth-first search | areas on a map |
| "all combinations", "in how many ways to place" | backtracking | queens, subsets |
| "the minimum / number of ways", choices repeat | dynamic programming | change, stairs |
| "the top K" | a heap, or sorting | the most popular words |
| "words by prefix" | a trie | autocompletion |

## A template for backtracking

The trickiest of these for beginners. It's a search through a tree of decisions: make a choice, go deeper, **undo the choice**.

```js
function search(path, options, results) {
  if (isComplete(path)) {
    results.push([...path]);      // a copy!
    return;
  }
  for (const option of options) {
    if (!isAllowed(path, option)) continue;   // cut off hopeless branches early
    path.push(option);
    search(path, options, results);
    path.pop();                   // undo
  }
}
```

## A template for a grid

```js
const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function neighbours(grid, y, x) {
  return DIRECTIONS
    .map(([dy, dx]) => [y + dy, x + dx])
    .filter(([ny, nx]) => grid[ny]?.[nx] !== undefined);
}
```

`grid[ny]?.[nx]` checks the borders without four comparisons.

## How long to think

For 5 minutes look for a kind in the table. Nothing? Write a brute-force solution: it's worth more than silence, it helps to see what repeats, and that repetition is what you then remove.
