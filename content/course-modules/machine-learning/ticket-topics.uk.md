Розкладіть звернення за трьома темами, спираючись на слова в них. Це базове рішення, яке має перевершити будь-яка мовна модель, а відповідає воно менш ніж за мілісекунду.

- `tokens(text)`: слова малими літерами. Слово — це послідовність літер a–z, можливо, з апострофом усередині (`can't`). Слова з одного символу відкиньте;
- `idf(texts)`: словник зі слова в `ln((1 + n) / (1 + d)) + 1`, де `n` — кількість текстів, а `d` — кількість текстів із цим словом. Округліть до 2 знаків, слова за абеткою. Це формула scikit-learn;
- `build()`: ненавчений конвеєр: `TfidfVectorizer` із вашою функцією як `tokenizer` (і `token_pattern=None`), потім `LogisticRegression(C=10)`;
- `top_words(model, n)`: для кожної теми `n` слів із найбільшими вагами;
- `scores(texts, topics, groups)`: пара середніх точностей `cross_val_score`: зі `StratifiedKFold(5, shuffle=True, random_state=0)` та з `GroupKFold(5)` за групами;
- `route(model, texts, limit)`: тема кожного тексту або `"person"`, якщо найбільша ймовірність моделі менша за `limit`.

Звернення складено з 15 фраз, тож за випадкового поділу модель уже бачила їх усі. Порівняйте це з перевіркою на **нових** фразах.

## Очікуваний результат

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
