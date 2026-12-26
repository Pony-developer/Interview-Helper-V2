Sort tickets by three topics with the words in them. It's a baseline that any language model has to beat, and it answers in less than a millisecond.

- `tokens(text)`: the words in small letters. A word is a run of letters a–z, possibly with an apostrophe inside (`can't`). Throw out words of one character;
- `idf(texts)`: a dictionary from a word to `ln((1 + n) / (1 + d)) + 1`, where `n` is the number of texts and `d` the number of texts with this word. Round to 2 digits, words in alphabetical order. It's the formula of scikit-learn;
- `build()`: an untrained pipeline: `TfidfVectorizer` with your function as the `tokenizer` (and `token_pattern=None`), then `LogisticRegression(C=10)`;
- `top_words(model, n)`: for each topic the `n` words with the largest weights;
- `scores(texts, topics, groups)`: a pair of mean accuracies of `cross_val_score`: with `StratifiedKFold(5, shuffle=True, random_state=0)` and with `GroupKFold(5)` by the groups;
- `route(model, texts, limit)`: the topic for each text, and `"person"` if the model's largest probability is below `limit`.

The tickets are made from 15 phrases, so with a random split the model has already seen all of them. Compare it with the check on **new** phrases.

## Expected output

```text
words: ['hello', 'the', 'card', "can't", 'pay']
idf: {'card': 1.0, 'lost': 1.69, 'paid': 1.69}
['payment', 'delivery', 'login']
delivery ['parcel', 'courier']
login ['password', "doesn't"]
payment ['invoice', 'was']
by rows: 1.0 | new phrases are harder: True
unsure ones go to a person: ['delivery', 'person']
```
