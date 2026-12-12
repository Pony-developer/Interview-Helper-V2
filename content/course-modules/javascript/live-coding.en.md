In a live coding round the interviewer watches **how** you work more than what you produce. A correct solution written in silence scores worse than a nearly correct one with clear reasoning.

## The first five minutes

1. **Restate the task** in your words: "So I get an array of orders and must return…".
2. **Ask about the edges**: can the input be empty? Are there duplicates? How large can it be? Must I keep the original?
3. **Walk through an example** by hand, aloud.
4. **Name a plan** and its complexity before writing: "I'll count with a Map: O(n)."

## While writing

- Start with the function signature and a test call at the bottom: you'll see results at once.
- Name variables properly even under stress: `seen`, not `s`.
- If you're stuck, say where: "I'm not sure how to handle the last group". The interviewer may give a hint, and taking it well is a skill too.
- Don't optimise early. A working simple solution first, then improve it.

## When you finish

- Run it on the example and on an edge case.
- Say the complexity: time and memory.
- Suggest what you'd improve: "with more time I'd add input checks and tests".

## Typical tasks for JavaScript developers

| Group | Examples |
| --- | --- |
| Re-implementing the platform | `debounce`, `Promise.all`, `bind`, `flat`, `EventEmitter`, `deepClone` |
| Data processing | group, merge, compare objects, flatten keys |
| Async | a pool, retries, a timeout, ordering of output |
| Algorithms | hash maps, two pointers, trees, BFS |
| UI logic (on a whiteboard) | autocomplete, infinite scroll, a modal with focus |

Most of these you have already written in this course. This module adds a few more and two more rounds of questions.

## Questions you should ask them

"What does a usual day look like?", "How is code reviewed?", "What would I do in the first month?", "What do you like least about the codebase?". An interview goes both ways.
