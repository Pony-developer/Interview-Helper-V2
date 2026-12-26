Put the whole course together: an assistant for the shop "Lampa" with hybrid search, access rights, a budget, a check of the sources and an evaluation. `words`, a toy `embed` and `numbers` are ready.

**The class `Assistant`:**

- `allowed(groups)`: the chunks that are `current` and open to everybody or to at least one of the groups. All the rest of the work is only with them.
- `by_words(question, chunks)`: the score is the sum of `1 / (the number of these chunks with the word)` over the common words. Without the zero ones, the best first, equal ones by id.
- `by_meaning(question, chunks, minimum)`: the cosine of the embeddings, at least `minimum`. Round it to 6 digits so that equal ones stay equal; the order is the same.
- `search(question, groups)`: in the mode `both`, merge both lists by `1 / (60 + place)`; in the modes `words` and `meaning`, use only one of them. At most `k` ids, equal ones by id.
- `fit(ids)`: in order, take the chunks that fit into the `budget` of words (`text.split()`). Skip those that don't.
- `ask(question, groups)`: fill in a `Trace`. If something is wrong, the answer stays `NOT_FOUND`, there are no sources, and `note` explains:
  - nothing got into the context, and the model isn't asked: `nothing was found`;
  - it answered `NOT_FOUND`: `the model refused`;
  - there are no ids in square brackets, or one of them wasn't given: `a wrong source`;
  - some of the `numbers` of the answer (without the brackets) aren't in the texts of its sources: `a number isn't confirmed`.

  Otherwise `answer` is the text without the brackets, and `sources` are the ids without repeats.

  The prompt: lines `<document id="…">…</document>`, then the instructions, and `Question: …` at the very end.

**`evaluate(assistant, cases)`**: `found` counts the questions with an answer whose needed chunk got into the prompt; `right` counts the cases where the sources are exactly the needed chunk, or empty if there's no answer; `failed` lists the questions that failed.

At the end compare the three modes: it's visible what each of the searches doesn't see.

## Expected output

```text
How do I get my cash? 
   ['rules#2'] -> ['rules#2'] -> The refund goes to the card within 5 days. ['rules#2'] 
What is E-4071? 
   ['errors#1'] -> ['errors#1'] -> E-4071: the lamp isn't connected to the network. ['errors#1'] 
Is the switch under guarantee? 
   ['warranty#1'] -> ['warranty#1'] -> The warranty on Aurora lasts 24 months and covers the switch. ['warranty#1'] 
When will the shipping arrive? 
   ['delivery#1'] -> ['delivery#1'] -> The courier brings the parcel in 3 days. ['delivery#1'] 
How many days to return a lamp? 
   ['rules#1', 'errors#1', 'errors#2'] -> ['rules#1', 'errors#1', 'errors#2'] -> A lamp can be returned within 14 days if it's clean. ['rules#1'] 
What bonus is in December? ['staff']
   ['hr#1'] -> ['hr#1'] -> The bonus in December is one salary. ['hr#1'] 
What bonus is in December? 
   [] -> [] -> The documents don't say. [] nothing was found
Who is the director? 
   [] -> [] -> The documents don't say. [] nothing was found
requests to the model: 6
the bonus got into the prompt for ['staff']: True
the bonus got into the prompt for a stranger: False
The documents don't say. | a number isn't confirmed
a wrong source
a small budget: ['rules#1']
words    {'found': '4 of 6', 'right': '6 of 8', 'failed': ['How do I get my cash?', 'When will the shipping arrive?']}
meaning  {'found': '5 of 6', 'right': '7 of 8', 'failed': ['What is E-4071?']}
both     {'found': '6 of 6', 'right': '8 of 8', 'failed': []}
```
