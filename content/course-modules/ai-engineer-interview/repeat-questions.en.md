Write a program that says which questions to repeat today, so that you remember them on the day of the interview.

Every question lives in a box from 0 to 4. The higher the box, the longer the pause: `PAUSES = [1, 2, 4, 8, 16]` days.

`Deck(questions, interview)`: `questions` is a dictionary: a question → its importance (a number), `interview` is the number of the day of the interview. At the beginning all of them are in box 0, and all are due on day 1.

`deck.today(day, limit)`: a list of the questions whose turn has come (`due <= day`), `limit` at most. The order: the more important ones first, then those with the lower box, then those that have been waiting longer (a smaller `due`), then by the alphabet.

`deck.answer(question, good, day)`: a good answer raises the box by 1 (4 at most), a bad one returns it to 0. The next time is `day + PAUSES[the new box]`. But everything must be repeated before the interview: if the time falls on the day of the interview or later, it becomes `interview - 1`; and if that's already not later than `day`, the question is finished, `due` is `None`, and it doesn't appear any more.

`deck.known()`: the share of importance (not of the number) that's in boxes from 2 up, 2 decimal places.

`deck.weak(n=3)`: `n` questions with the greatest number of bad answers, only those that have at least one; if equal, by the alphabet.

`prepare(deck, person, limit)`: goes through the days from 1 to `interview - 1`; on each day takes `today` once and answers all of these questions, where `person(question, day)` returns `True` or `False`. Returns a list with the number of questions for each day.

## Expected output

```text
day 1: ["What's RAG?", "Why isn't accuracy enough?", "What's a KV cache?"]
day 1: ["Why isn't accuracy enough?"]
day 2: ["Why isn't accuracy enough?", "What's the GIL?"]
day 3: ["Why isn't accuracy enough?", "What's RAG?", "What's a KV cache?", "What's the GIL?"]
known: 0.0 | weak: ["What's the GIL?"]
known: 0.33 | the next time for RAG: [15]
before the interview: [19]
finished: True
5 a day: known 88%, answers 140, the first and the last week: [5, 5, 5, 5, 5, 5, 5] [5, 5, 5, 5, 5, 5, 5]
10 a day: known 94%, answers 219, the first and the last week: [10, 10, 10, 10, 10, 10, 10] [5, 2, 7, 6, 1, 2, 10]
20 a day: known 98%, answers 224, the first and the last week: [20, 20, 20, 20, 18, 8, 6] [0, 2, 2, 0, 0, 0, 20]
two days before: [40, 40] 0.54 ['question 08', 'question 09']
```
