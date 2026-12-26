You have a library of letters with categories, and there's room for only a few in the prompt. Choose them for each question separately.

`choose(question, library, count, budget)` returns at most `count` examples:

1. rank the examples by `similarity` to the question, the most similar first; equal ones keep their order in the library;
2. take the most similar example of **each category** first, so the model sees all the options, then the others in order of similarity;
3. an example that doesn't fit into what's left of `budget` (its price is `size(example)`) is skipped, and the next ones are still tried;
4. skip the question itself: an example with the same text, regardless of case and extra spaces, would tell the model the answer;
5. return the chosen ones so that **the most similar is last**, next to the question.

The last line compares two approaches on a simple "model" that repeats the category of the nearest example: four fixed examples for everyone, and four chosen for each question.

## Expected output

```text
four:
  other    Thank you, everything is great!
  delivery Where is my parcel now?
  product  How bright is the lamp?
  refund   I want my money back for the lamp
six:
  other    Thank you, everything is great!
  delivery My parcel was sent a week ago and is still not here
  delivery Where is my parcel now?
  product  How bright is the lamp?
  refund   The lamp is broken, return the money
  refund   I want my money back for the lamp
a small budget:
  delivery Where is my parcel now?
  product  How bright is the lamp?
  refund   I want my money back for the lamp
two, although there are four labels:
  delivery Where is my parcel now?
  refund   I want my money back for the lamp
the test question isn't its own example: True
no library: [] | the library is untouched: Where is my parcel now?
the same four for all: 3 of 5 | chosen for each: 5 of 5
```
