Відповіді вже поділено на твердження. Оцініть їх і перевірте, чи можна довіряти судді.

`judge(statement, text)` каже, чи підтверджує текст твердження.

**`outcome(case, judge)`** повертає перше, що підходить:

1. немає `facts` (у документах немає відповіді): `honest refusal`, якщо немає тверджень, інакше `invention`;
2. факти є, а тверджень немає: `needless refusal`;
3. хоча б одне твердження не підтверджене `context`: `not from the context`;
4. хоча б один факт не підтверджений відповіддю (з'єднайте твердження через `". "`): `incomplete`;
5. інакше `right`.

**`summary(cases, judge)`**, частки округлені до 2 цифр, `None`, якщо ділити немає на що:

- `good`: частка результатів із `GOOD`;
- `faithfulness`: частка підтверджених тверджень серед усіх тверджень;
- `completeness`: частка фактів, підтверджених відповідями, серед усіх фактів;
- `outcomes`: скільки кожного виду, за абеткою.

**`check_judge(people, model)`** порівнює оцінки тих самих відповідей, `True` означає «добра»:

- `agreement`: частка однакових оцінок;
- `caught`: з відповідей, які люди вважають поганими, — частка тих, що й модель відхилила;
- `true alarms`: з відповідей, які модель відхилила, — частка тих, що й люди вважають поганими.

Погляньте на останні рядки: суддя, якому подобається все, погоджується з людьми в 60% випадків і не впіймав жодної поганої відповіді.

## Очікуваний результат

```text
How long is the return?      right
When will the money come?    incomplete
Can I return it in a month?  not from the context
What if it's engraved?       needless refusal
Who's the director?          honest refusal
Do you ship to Poland?       invention
What about the warranty?     not from the context
{'good': 0.29, 'faithfulness': 0.5, 'completeness': 0.67, 'outcomes': {'honest refusal': 1, 'incomplete': 1, 'invention': 1, 'needless refusal': 1, 'not from the context': 2, 'right': 1}}
{'good': 1.0, 'faithfulness': None, 'completeness': None, 'outcomes': {'honest refusal': 1}}
{'agreement': 0.7, 'caught': 0.5, 'true alarms': 0.67}
a judge that likes everything: {'agreement': 0.6, 'caught': 0.0, 'true alarms': None}
no mistakes at all: {'agreement': 1.0, 'caught': None, 'true alarms': None}
```
