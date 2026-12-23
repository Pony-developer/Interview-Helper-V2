A live coding round is 30–60 minutes in a shared editor. You write a small function or component while somebody watches. The goal is not only the code: the interviewer checks how you think, how you react to hints and what it would be like to work with you.

## A plan for 40 minutes

| Minutes | What you do | What you say |
| --- | --- | --- |
| 0–5 | Read the task, ask questions, write two or three examples | "For an empty list I return an empty string, right?" |
| 5–8 | Describe the approach before you write it | "I'll keep a map of running requests" |
| 8–28 | Write the simplest version that works | Name each step, not each character |
| 28–35 | Run it, check the edge cases, fix | "Now a query with a dot in it" |
| 35–40 | Complexity and possible improvements | "With 10 000 rows I would add virtualization" |

## Questions worth asking

- What does the input look like? Can it be empty, very long, or wrong?
- What should happen on an error, and while the data is loading?
- May I use a library or modern syntax?
- What matters more today: a complete solution or clean code for a part of it?

One or two questions are enough. If the answer is "you decide", say your decision aloud and go on.

## Start simple, then improve

First make the main case work, even if it is slow. A finished simple solution is better than half of a clever one.

```js
// Step 1: it works
const unique = (list) => list.filter((x, i) => list.indexOf(x) === i);   // O(n²)

// Step 2: say why, then improve it
const uniqueFast = (list) => [...new Set(list)];                          // O(n)
```

## The traps they hide in frontend tasks

- **Races.** An old answer arrives after a new one. Remember the current request and ignore the others.
- **Mutation.** `sort`, `push` and `splice` change the source. React then doesn't see the change.
- **Regular expressions from user input.** Escape special characters, or `C++` breaks your search.
- **Numbers as strings.** `"10" < "9"` is `true`.
- **Accessibility.** A `div` with a click handler is not a button: it has no focus and no Enter.
- **Cleanup.** Timers, listeners and requests must stop when the component is removed.

## When you are stuck

1. Say it: "I'm not sure how to split the text and keep the matches".
2. Take a smaller case: one match, no special characters.
3. Print the intermediate values instead of guessing.
4. Take the hint. Using it well is a plus, not a minus.

## How to train with this module

Set a timer for 20 minutes per task, speak aloud, and don't open other tabs. After you pass the checks, spend two more minutes on the question from the end of every interview: *what would you change if this went to production?*
