Точний пошук порівнює питання з усім. Ідея IVF — заздалегідь поділити вектори на групи й зазирати лише в найближчі.

Усі вектори мають довжину 1, тож схожість — це скалярний добуток. `kmeans` і `exact` уже готові.

- `IVF.add(vectors)`: кожен вектор іде до списку свого найближчого центра. Нумерація наскрізна через усі виклики `add`: 0, 1, 2…
- `IVF.search(query, k, probes, allowed)`: візьміть списки `probes` найближчих центрів і порівняйте запит лише з векторами в них. Поверніть номери `k` найкращих (рівні — за номером) і кількість порівняних векторів. Якщо задано `allowed`, вектори поза цією множиною пропускаються **до** порівняння й не рахуються.
- `measure(...)`: середній recall (яку частку з `k`, знайдених `exact`, знайшов і індекс) і середня частка порівняних векторів.
- `enough_probes(...)`: найменша кількість `probes`, що дає recall щонайменше `target`. Від додавання проб recall не падає, тож підійде двійковий пошук: 7 вимірювань замість 100.

В останній перевірці підходить лише один документ із 200. Порівняйте, що лишиться, якщо фільтрувати після пошуку і всередині нього.

## Очікуваний результат

```text
[[0, 1], [2, 3, 4]]
one list: ([1, 0], 2) | both: ([1, 0, 4], 5)
added later: [1, 5]
in all the lists: 20000
probes   1: recall 79.3%, compared 1.1% of the vectors
probes   2: recall 87.8%, compared 2.1% of the vectors
probes   5: recall 94.7%, compared 5.0% of the vectors
probes  10: recall 98.0%, compared 10.0% of the vectors
probes 100: recall 100.0%, compared 100.0% of the vectors
for a recall of 0.8: probes 2
for a recall of 0.95: probes 6
for a recall of 1.0: probes 37
10 results are needed. Filter after the search: 0.1 left, inside it: 5.3
```
