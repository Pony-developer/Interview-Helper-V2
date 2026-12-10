Experienced developers find bugs quickly because they have seen them before. Here are the usual suspects, grouped by what you notice on the screen.

## "I see NaN, undefined or [object Object]"

| Symptom | Usual cause |
| --- | --- |
| `NaN` | `undefined` got into arithmetic: a misspelt field |
| `"105"` instead of `15` | a number came as a string from a form or URL |
| `[object Object]` | an object was joined to a string |
| `[object Promise]` or `{}` | a forgotten `await` |
| `undefined` | a forgotten `return`, or braces in an arrow function |

## "It works, but sometimes wrong"

- **Falsy values.** `if (index)` fails for index 0, `count || 10` replaces a valid 0. Check `!== -1`, use `??`.
- **Shared data.** Two places hold one object, and one changes it. Look for `sort`, `splice`, `push`, `Object.assign(target, ...)`.
- **Order of answers.** A slow old request arrives after a fast new one.
- **A regular expression with `g`** remembers its position between `test` calls.
- **Time.** Something breaks on the 31st, in February, after midnight or in another time zone.

## "Works only the first time" or "gets slower and slower"

- A listener is added on every click and never removed.
- `setInterval` isn't stopped, and a second one starts.
- A generator or iterator has already been used up.
- The body of a `fetch` response was read twice.

## "Nothing happens at all"

- An error was swallowed by an empty `catch`.
- `forEach(async ...)` isn't awaited.
- `this` is `undefined` inside a callback.
- The script ran before the element appeared on the page.

## A method for the hunt

Don't change code at random. Write down one sentence: "I expect X here, but I see Y". Then halve the distance: print the value in the middle of its path. Wrong already? The bug is above. Still right? It is below. Five such steps search through a thousand lines.
