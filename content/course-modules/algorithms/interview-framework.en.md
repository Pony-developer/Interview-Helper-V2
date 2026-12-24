An algorithm interview tests **how you think** at least as much as whether you finish. A steady method beats raw speed: interviewers can only grade what they see and hear.

## The seven steps

### 1. Understand (2–5 minutes)

- Restate the problem in your own words.
- Ask about the **input**: size (10? 10⁵? does it fit in memory?), ranges, negatives, duplicates, empty input, sorted or not, characters (ASCII? Unicode?).
- Ask about the **output**: one answer or all? Any order? What if there's no answer?
- Work through the given example by hand, then invent a small tricky one.

### 2. Brute force first

Say the simplest correct solution and its complexity: "Checking every pair is O(n²). That works for small n, but n is 10⁵, so I want O(n log n) or better." It proves you understood the problem, gives a fallback, and often hints at the optimisation (what is the brute force repeating?).

### 3. Optimise

Look for the bottleneck and ask which tool removes it:

- repeated searching → a **hash map** or sorting + **binary search**;
- re-summing ranges → **prefix sums** or a **sliding window**;
- repeated subproblems → **memoization / DP**;
- "the best so far" → a **heap**;
- sorted input → **two pointers**;
- connections → a **graph** (BFS, DFS, union-find).

Use the constraints: n ≤ 20 allows 2ⁿ; n ≤ 10⁵ needs O(n log n).

### 4. Agree before coding

Explain the approach in a few sentences, with its time and memory complexity, and get a nod. A clear plan saves you from coding the wrong thing for 20 minutes.

### 5. Code cleanly

- Meaningful names (`left`, `windowSum`, `visited`), not `a1`, `tmp2`.
- Small helper methods (`IsValid(r, c)`, `Neighbours(v)`).
- Talk while you write: what each block does, why the loop condition is what it is.
- If you're stuck on a detail, say so, leave a clear `// TODO: handle duplicates`, and continue; come back to it.

### 6. Test

Don't say "I think it works". **Trace** your code on the example, line by line, with the actual variable values. Then test edge cases: empty, one element, all equal, the largest values, negatives. Fix bugs calmly; finding your own bug is a plus, not a minus.

### 7. Analyse and discuss

State the final complexity. Mention trade-offs and follow-ups: "With a stream instead of an array I'd use a heap of size k", "For a distributed version I'd shard by key".

## Communication habits that matter

- **Think aloud.** Silence for five minutes is the worst signal. Even "I'm considering a heap, but I'm not sure it helps because…" is useful.
- **Take hints.** A hint isn't a failure; ignoring it is.
- **Be honest:** "I don't remember the exact name of that API" is fine; write a clear equivalent.
- **Manage time:** a working O(n log n) solution beats an unfinished O(n) one.

The next lecture covers how this changes in take-home tasks and in rounds where an AI assistant is allowed.

## Practising

Solve problems by pattern (this course's modules), then mixed. Time yourself (35–45 minutes per medium problem). Re-solve old problems from a blank editor after a week. Practise **out loud**, ideally with a friend playing the interviewer.
