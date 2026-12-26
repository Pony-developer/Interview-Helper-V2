A live task from work with streams: a model's text arrives in pieces, and what the user mustn't see may be **split between two pieces**.

`until_stop(pieces, stops)`: a generator. Pass on the text until the first of the strings in `stops`, which itself isn't shown, nor anything after it. The rules:

- show everything as early as possible: hold back only the end of the text that may turn out to be the beginning of a stop string;
- if several stop strings are found, the one that begins earlier wins;
- after the stop don't take any more pieces from the stream (you're paying for it);
- if the stream has ended, show what was held back;
- don't yield empty strings.

`hide(pieces, start, end)`: a generator that passes on everything except the parts between `start` and `end` together with these marks, for example a model's thoughts in `<think>…</think>`. There may be several such parts, and the marks may be split too. If the end mark never came, what was hidden stays hidden.

A hint: write a function that finds the length of the longest end of a text that's a beginning of one of the marks (but not a whole mark).

The checks look not only at the text but also at which piece it appeared after.

## Expected output

```text
simple: [(1, 'Hello'), (2, ', world')] taken 3 of 4
split: [(1, 'Yes. ')] taken 3 of 4
false alarm: [(1, 'Yes. '), (3, 'ENough')] taken 3 of 3
at the end: [(1, 'Go to the '), (2, 'EN')] taken 2 of 2
the earlier one: [(1, 'a')] taken 1 of 1
repetitions: [] taken 3 of 4 [] taken 2 of 2
nothing to show: [] taken 2 of 2 | no stops: [(1, 'a'), (3, 'b')] taken 3 of 3
hidden: [(2, 'He'), (3, 'llo '), (4, '<b>you</b> '), (6, '!')] taken 6 of 6
one letter at a time: Hello <b>you</b> !
several in one piece: [(1, 'ace')] taken 1 of 1
not finished: [(1, 'ok ')] taken 1 of 1
```
