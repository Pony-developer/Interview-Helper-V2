A request is put together from several parts, and all of them together don't always fit into the window. Decide in code what gets in, instead of finding out from an error.

- `cut_text(text, limit)` leaves a text that fits as it is. Otherwise it keeps as many whole words from the start as possible and adds `MARK`; the result together with the mark takes at most `limit` tokens. If not even one word fits, it returns an empty string;
- `fit(parts, window, answer)` first sets aside `answer` tokens for the reply. Parts with priority 1 always get in, whole. If they don't fit, raise `ValueError("the required parts need 39 tokens, there are 20")`;
- the other parts go by priority, equal ones in their order. A part that fits gets in whole; one with `cut=True` is shortened to what's left; the rest are left out. A smaller part may still fit after a big one that didn't;
- the chosen parts are returned **in their first order**, together with the names of those left out. Don't change the parts you were given.

`count_tokens` counts bytes, and a Ukrainian letter takes two of them, so the checks also show how the language affects the budget. `replace(part, text=...)` makes a copy of a frozen dataclass with another text.

## Expected output

```text
'one two […]' 'one two three' ''
Ukrainian: 14 words | English: 25 words in 40 tokens
1000: ['system', 'rules', 'history', 'order', 'question'] dropped [], 387 of 950
400: ['system', 'rules', 'history', 'order', 'question'] dropped [], 350 of 350
250: ['system', 'rules', 'history', 'order', 'question'] dropped [], 198 of 200
160: ['system', 'history', 'order', 'question'] dropped ['rules'], 109 of 110
90: ['system', 'question'] dropped ['rules', 'history', 'order'], 39 of 40
shortened: The customer asked about a del ... o Lviv. The […]
the parts themselves haven't changed: True
a small one may fit after a big one: ['must', 'small']
ValueError: the required parts need 39 tokens, there are 20
```
