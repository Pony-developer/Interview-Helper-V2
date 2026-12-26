The agent has access to dozens of tools, and all of their descriptions don't fit in a request. Make a set in which only the basic ones are visible at once, and the rest are found when needed.

`words(text)` returns the list of the words: lower case, letters and digits only (`calendar_create` is two words), without `STOP`. Cut a final `s` from words longer than three letters, so that `invoices` finds `invoice`.

`Toolbox(tools, always)` receives a list of `Tool`s and the names of those that are always visible.

- `visible()` returns the names whose descriptions go into the request: first the always visible ones, in the given order, then the loaded ones, **in the order of loading**. New ones are only added to the end, so the beginning of the request stays the same and is taken from the cache.
- `find(query, limit=3)` looks among the tools that aren't visible yet. The score of a tool is the sum of the weights of the **different** words of the query that occur in it: a word from the name counts `2 * weight`, one only from the description counts `weight`. The weight of a word is `log(1 + N / n)`, where `N` is the number of all the tools (visible ones too), and `n` is how many of them contain the word: a rare word says more than a common one. Tools with a zero score aren't returned. Order by the score, and if equal, by name. The found ones become loaded. Return their list.
- `call(name, **args)`: if the tool is visible, run it. If it exists but isn't loaded, don't run it: the model has never seen its description, so it guessed the arguments. Load it and raise a `ToolError`: `mail_send wasn't loaded; its description is available now, check the arguments and call it again`. If there's none, the error is `there's no tool x; use find_tools`.
- `size()` is the total length of the descriptions of the visible tools.

## Expected output

```text
['find', 'invoice', 'client', 'calendar', 'create', '2027', 'bus']
['calendar_search', 'mail_search'] 82
invoices: ['invoice_search', 'invoice_create']
a rare word wins: ['hall_price']
nothing: [] []
the visible ones aren't returned: ['calendar_create', 'calendar_delete']
['calendar_search', 'mail_search', 'invoice_search', 'invoice_create', 'hall_price', 'calendar_create', 'calendar_delete'] of 10
a repeated search adds nothing: True True
mail_search {'word': 'hall'}
error: mail_send wasn't loaded; its description is available now, check the arguments and call it again
mail_send {'to': 'band@example.com', 'text': 'Hi'}
error: there's no tool mail_delete; use find_tools
['mail_search', 'mail_send'] 42 -> 79 | all of them: 374
```
