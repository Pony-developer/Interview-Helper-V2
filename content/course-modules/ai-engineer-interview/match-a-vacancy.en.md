Compare vacancies with what you can do, and find out what to learn first.

`SKILLS` is a dictionary: a skill → a list of its spellings.

`find(text)`: a sorted list of the skills which are in the text. The case doesn't matter; the spelling must be a **separate word**, that is, there's no letter, digit or `_` right before or after it, but a plural `s` at the end is allowed ("LLMs"). `RAG` isn't in "storage".

`read(vacancy)`: a dictionary `{"required": [...], "nice": [...]}`. The lines after the line `Required:` belong to the first list, and those after `Nice to have:` to the second one (these lines are compared without regard to case and spaces at the edges). What's before the first heading is ignored. Lines where `NOT_NEEDED` is found (the pattern is ready) are skipped. A skill found in both lists stays only in `required`. The lists are sorted, without repetitions.

`fit(vacancy, known)`: a dictionary: `score`, the share of points, where a required skill gives 2 points and a desirable one gives 1, rounded to 2 decimal places (if nothing is asked for, it's `1.0`); `missing`: required ones that you lack.

`rank(vacancies, known)`: `vacancies` is a dictionary: a name → a text. A list of pairs `(name, score)` by decreasing score, and if equal, by the name.

`learn_first(vacancies, known, n=3)`: the skills you lack, by decreasing points over all the vacancies (2 for a required one, 1 for a desirable one), and if equal, by the alphabet; pairs `(skill, points)`, `n` at most.

## Expected output

```text
found: ['agents', 'kubernetes', 'llm', 'python', 'pytorch']
nothing: []
{'required': ['fastapi', 'llm', 'python', 'rag'], 'nice': ['agents', 'docker', 'evaluation']}
{'required': ['kubernetes', 'python', 'rag', 'sql'], 'nice': ['agents', 'evaluation']}
startup: {'score': 0.55, 'missing': ['fastapi']}
bank: {'score': 0.6, 'missing': ['kubernetes']}
agency: {'score': 0.5, 'missing': ['agents']}
friends: {'score': 1.0, 'missing': []}
rank: [('friends', 1.0), ('bank', 0.6), ('startup', 0.55), ('agency', 0.5)]
learn: [('agents', 4), ('evaluation', 2), ('fastapi', 2)]
everything's known: []
```
