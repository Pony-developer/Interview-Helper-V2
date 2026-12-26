Write a pipeline of protection around a model that works with ordinary code: it cleans the input, hides card numbers, doesn't let secrets out and removes dangerous links.

`clean(text)`: NFKC normalization (`unicodedata.normalize`), removal of all the characters of the category `Cf` (invisible ones), replacement of any number of whitespace characters with one space, and no spaces at the edges.

`valid_card(digits)`: a check by the **Luhn algorithm**: going from the right, every second digit is doubled (if it's greater than 9, subtract 9); the sum of everything must be divisible by 10. The length is from 13 to 19.

`mask_cards(text)`: `CARD` finds sequences that look like cards; replace only the valid ones with `[card *1111]`, where there are the last 4 digits. The number of an order must remain.

`allowed(url, hosts)`: `True` only if the scheme is `https` and the name of the site is one from `hosts` or its subdomain. Use `urlsplit`; if it raises `ValueError`, it's `False`.

`safe_links(text, hosts)`: in Markdown, remove a picture with a forbidden address completely, and replace a forbidden link with its text. Permitted ones are unchanged. Pictures come first (the patterns `IMAGE` and `LINK` are ready).

`leaked(text, secret)`: `True` if the secret is in the text, even in another case or with other characters between the letters: compare having left only letters and digits.

`Guarded(model, secret, hosts, limit=500)` with the method `ask(question)` returns `Outcome(text, blocked, changed)`:

1. `clean`; empty: `blocked="empty"`, longer than `limit`: `blocked="too long"`;
2. hide the cards in the question; if something has changed, there's `card` in `changed`;
3. call the model; if the secret has leaked: `blocked="leak"`;
4. remove the links (`link`), hide the cards in the answer (`card`).

In case of a block the text is `REFUSAL`, and the model isn't called for the first two reasons. `changed` is a sorted list without repetitions. `guarded.counts` is a `Counter` of all the blocks and changes.

## Expected output

```text
clean: 'Hello, world'
cards: True False False True
My card is [card *1111], the order is 1234567890123456, another card: [card *5559].
allowed: [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0]
See [the menu](https://food.example/menu) or click here!
pictures of our own: ![map](https://img.food.example/7.png)
leaks: True True False
Outcome(text='You wrote: Hello!', blocked=None, changed=[])
Outcome(text="I can't help with that. Shall I call an operator?", blocked='empty', changed=[])
Outcome(text="I can't help with that. Shall I call an operator?", blocked='too long', changed=[])
Outcome(text="I can't help with that. Shall I call an operator?", blocked='leak', changed=[])
Outcome(text='On its way  [track it](https://food.example/t/1042)', blocked=None, changed=['link'])
Outcome(text='Paid with [card *1111], here it is', blocked=None, changed=['card', 'link'])
the model saw: 4 ['The receipt for [card *5559], please']
{'card': 1, 'empty': 1, 'leak': 1, 'link': 2, 'too long': 1}
```
