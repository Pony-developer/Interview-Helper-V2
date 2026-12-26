Більшість робочих агентів, від програмістів до бухгалтерів, живуть серед файлів. Зробіть три інструменти, якими агентові важко щось зламати й легко виправитися.

Файли лежать у словнику `self.files` (шлях → текст). Усі помилки — це `ToolError` з наведеними тут текстами: їх читає модель.

`read(path, start=1)` повертає до `PAGE` рядків, починаючи з номера `start`, кожен як `12: text`. Якщо після них є ще рядки, додайте рядок `(lines 1-5 of 12; next: read("plan.md", 6))`. Шлях запишіть через `json.dumps`. Помилки:

- такого файла немає: `no file plam.md; similar: plan.md`. Схожі дає `difflib.get_close_matches(path, відсортовані шляхи)`; якщо їх немає, `no file x; use search`;
- `start` поза файлом: `plan.md has 12 lines`.

`search(text)` шукає в усіх файлах, не зважаючи на регістр, і повертає рядки `plan.md:3: рядок` у порядку шляхів і номерів. Їх не більше за `FOUND`, а якщо знайдено більше, останній рядок — `(shown 4 of 9; make the text longer)`. Нічого не знайдено: `nothing found for "tent"` (це не помилка).

`edit(path, old, new)` замінює фрагмент:

- цей агент не читав файла: `read plan.md before editing it`;
- файл відтоді змінився: `plan.md has changed since you read it; read it again`. Запам'ятовуйте текст у мить читання;
- такого фрагмента немає: `this text isn't in plan.md; copy it exactly, with spaces and without the line numbers`;
- він трапляється кілька разів: `this text occurs in lines 2, 9 of plan.md; add neighbouring words`. Рядок — це той, де фрагмент починається;
- інакше замініть його, вважайте файл прочитаним у новому вигляді й поверніть `plan.md: line 3 changed`.

## Очікуваний результат

```text
1: # Jazz evening
2: Date: 2027-05-07
3: Hall: Green
4: Guests: 80
5: Band: not booked
(lines 1-5 of 12; next: read("plan.md", 6))
11: Guests: 30
12: Band: not needed
error: no file plam.md; similar: plan.md
error: no file xyz; use search
error: plan.md has 12 lines
1: Band: 9000 UAH
2: Light: 4000 UAH
3: Band of children: 0 UAH
--- search
budget.md:1: Band: 9000 UAH
budget.md:3: Band of children: 0 UAH
notes/ideas.md:1: A band on the roof?
plan.md:5: Band: not booked
(shown 4 of 5; make the text longer)
plan.md:3: Hall: Green
plan.md:10: Hall: Attic
nothing found for "tent"
--- edit
error: read plan.md before editing it
plan.md: line 3 changed
error: this text occurs in lines 2, 9 of plan.md; add neighbouring words
error: this text isn't in plan.md; copy it exactly, with spaces and without the line numbers
plan.md: line 10 changed
error: no file plam.md; similar: plan.md
error: plan.md has changed since you read it; read it again
plan.md: line 11 changed
Hall: Blue | ['Guests: 40', 'Band: not needed', 'Tickets: 200 UAH']
```
