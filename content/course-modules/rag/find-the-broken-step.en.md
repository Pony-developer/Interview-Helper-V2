The assistant answers wrongly, and the team argues: "Let's take a better model!", "No, a better database!" End the argument with facts: for each question find the step where the needed fact was lost.

A fact is "in a text" if `normal(fact)` is contained in `normal(text)`.

`diagnose(case)` returns:

- if the answer is right: `fine` when a chunk with the fact was among the `given`, otherwise `lucky guess`: the model answered from memory, and next time it may not be lucky;
- if it's wrong, the first that fits:
  1. `no document`: none of the documents has the fact;
  2. `cut in two`: a document has it, but no single chunk does;
  3. `model missed it`: a chunk with the fact was in the prompt;
  4. `ranked too low`: such a chunk is among the `ranked` but not among the `given`;
  5. `not found`: the search didn't return it at all.

`report(cases)` returns lines about the problems (without `fine`), the most frequent first, equal ones in the order they appeared: `2 of 8: not found -> improve the search`. The advice is in `ADVICE`.

## Expected output

```text
When does the money come?    fine
Who's the director?          no document
How many days to return?     cut in two
How long is the guarantee?   not found
And the warranty?            ranked too low
Is the warranty two years?   model missed it
What's the warranty?         lucky guess
Is a year covered?           not found
2 of 8: not found -> improve the search
1 of 8: no document -> write the document or answer that there's no data
1 of 8: cut in two -> change the chunking
1 of 8: ranked too low -> add reranking or give more chunks
1 of 8: model missed it -> improve the prompt or take a stronger model
1 of 8: lucky guess -> check it: the answer wasn't in the prompt
[] []
```
