Messages from a support form will be given to a language model. Clean them and hide personal data.

`clean_text(texts)` takes a Series and returns a cleaned one, with gaps still in place:

1. replace HTML tags with a space and decode codes such as `&nbsp;` (`html.unescape`; `map(..., na_action="ignore")` skips gaps);
2. apply `NFKC`, so that a no-break space becomes an ordinary one, turn any run of whitespace into a single space, and remove spaces at the edges;
3. replace with marks: `[CARD]` for 16 digits in groups of four, with spaces, hyphens or nothing between them; `[PHONE]` for a number that starts with `+`, with 10 digits or more, possibly with spaces, hyphens and brackets; `[EMAIL]` for addresses.

Ordinary numbers, such as an order number or a price, must stay.

`prepare(raw, min_length)` returns a table with the columns `text` and `chars` (the length). Drop gaps, texts shorter than `min_length`, and repetitions **regardless of letter case**; keep the first of the repeated ones, and number the rows from 0.

## Expected output

```text
"Hello! My order isn't here."
'Call me: [PHONE], or write to [EMAIL]'
"hello! my order isn't here."
'Card [CARD] was charged twice'
'ok'
nan
'Order 20260115 cost 1500 UAH'
                                    text  chars
0            Hello! My order isn't here.     27
1  Call me: [PHONE], or write to [EMAIL]     37
2          Card [CARD] was charged twice     29
3           Order 20260115 cost 1500 UAH     28
the source is untouched: True 7
```
