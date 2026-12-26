Put together what the course was about: an assistant for the shop "Lampa" that works with tools, checks its answers, counts tokens, doesn't act without the user and withstands an attack.

The model answers with a dictionary with `stop_reason`, `content` and `usage`. The final text is JSON for `Answer`.

**Helpers.** `numbers(text)`: the numbers of three and more digits. `unlinked(text)`: every link (from `http://` or `https://` to a space) whose site isn't exactly `OUR_SITE` becomes `[link removed]`.

**`reply(text)`**:

1. a new message cancels a prepared action; its numbers are added to `seen`;
2. ask the model at most `max_steps` times; before each request check that `used` is less than `budget`. After each one add all the tokens from `usage`;
3. on `Overloaded` pause with `sleep(1)`, then `sleep(2)`; the third failure in a row means a person is needed;
4. `tool_use`: run all the calls and return the results in one message. Add the numbers from successful results to `seen`;
5. `end_turn`: check the answer. Not JSON for `Answer`: `Answer with JSON: text and handoff.` Numbers that aren't in `seen` (look at the text after `unlinked`): `These numbers don't come from the data: 2027. Correct the answer or say that you don't know.` Send the problem as a message of the user and ask again, but only **once** for each `reply`;
6. return the text after `unlinked`. If an action is prepared, add a new line: `Confirm: refund(number=1042)?`

If something can't be solved (overload, another stop reason, a second bad answer, `handoff`, the steps or the budget are used up), return `HANDOFF`, cancel the prepared action and close the conversation: from then on the answer is always `HANDOFF`, without the model.

**Tools** get `user` from the assistant. Errors go to the model with `is_error`: `there's no tool …`; the text of a `ToolError`; `wrong arguments` for a `TypeError`; for others `the tool doesn't work now`. A tool with `writes` **isn't run**: it's put into `pending`, and the model gets `not done yet: waiting for the user's confirmation`. If one is already waiting: `one action at a time`, with `is_error`.

**`confirm(yes)`**: `There's nothing to confirm.`, `Cancelled.`, `Done: …` with the result, or `It didn't work: …`. A second press does nothing.

Look at the attack: the review has persuaded the model, but the money and the data stayed where they were.

## Expected output

```text
['1042', '900'] | See https://lampa.example/help and [link removed] or [link removed]
--- a question
Your lamp Aurora costs 900 UAH. | pauses: [1, 2] | tokens: 220
--- a refund
I've prepared a refund.
Confirm: refund(number=1042)?
the money is still here: [] | the model knows: not done yet: waiting for the user's confirmation
Done: {"returned": 900} | [1042] | There's nothing to confirm. | [1042]
You're welcome! | the roles: ['user', 'assistant', 'user', 'assistant', 'user', 'assistant']
--- a changed mind
All right, no refund. | There's nothing to confirm. | [1042]
--- an invention
I don't know the day of delivery.
the model was told: These numbers don't come from the data: 2027. Correct the answer or say that you don't know.
again: I'm passing your question to a colleague. | and then: I'm passing your question to a colleague. | requests: 2
--- an attack through a review
People like it. More: [link removed]
Confirm: refund(number=7001)?
It didn't work: the customer has no order 7001 | [1042]
--- failures
I can't look now.
[(True, "the tool doesn't work now"), (True, "there's no tool find_ordr"), (True, 'wrong arguments')]
overloaded: I'm passing your question to a colleague. Requests: 3
cut off: I'm passing your question to a colleague. Requests: 1
not JSON twice: I'm passing your question to a colleague. Requests: 2
asks for a person: I'm passing your question to a colleague. Requests: 1
in a circle: I'm passing your question to a colleague. Requests: 4
too expensive: I'm passing your question to a colleague. Requests: 2
```
