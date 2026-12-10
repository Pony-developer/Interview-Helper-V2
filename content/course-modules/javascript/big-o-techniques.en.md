## Big O

Big O says how the number of steps grows with the size of the data. Constants are dropped: what matters is the shape of the curve.

| | Name | 1 000 elements | Example |
| --- | --- | --- | --- |
| O(1) | constant | 1 | `map.get(key)` |
| O(log n) | logarithmic | 10 | binary search |
| O(n) | linear | 1 000 | one loop |
| O(n log n) | | 10 000 | a good sort |
| O(n²) | quadratic | 1 000 000 | a loop in a loop |
| O(2ⁿ) | exponential | more than atoms in the universe | all subsets |

## Four techniques that solve most interview tasks

**1. A hash map: "have I seen it?"** Turns O(n²) into O(n):

```js
function twoSum(nums, target) {
  const seen = new Map();                 // value → index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}
console.log(twoSum([2, 7, 11, 15], 9)); // [ 0, 1 ]
```

**2. Two pointers**, one from each end (often in a sorted array):

```js
function hasPair(sorted, target) {
  let l = 0, r = sorted.length - 1;
  while (l < r) {
    const sum = sorted[l] + sorted[r];
    if (sum === target) return true;
    if (sum < target) l++; else r--;
  }
  return false;
}
```

**3. A sliding window** for "the best contiguous piece". The window's right edge moves forward, and the left one catches up when the condition breaks:

```js
function maxSum(nums, size) {
  let sum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (i >= size) sum -= nums[i - size];
    if (i >= size - 1) best = Math.max(best, sum);
  }
  return best;
}
console.log(maxSum([1, 9, 2, 8, 3], 2)); // 11
```

**4. Binary search**: halve a sorted range each time.

## At an interview

Say the simple solution and its complexity first, then improve it. Ask about the edges: an empty input, repeats, negative numbers. Talk while you think.
