Two companies use one system: "Lampa" and "Vesna". Write a search that doesn't show anything unnecessary, and a test that catches a search that does.

**`may_see(user, record, today)`**: the same company; the record is open to everybody (`groups` is empty) or has a common group with the user; `today` lies between `since` and `until`, both included. Dates in the form `2026-12-25` are compared as strings.

**`SafeSearch`**, called as `search(user, query, k, today)`: at most `k` ids, the most similar first, equal ones by id.

- Filter **before** choosing the best.
- The results are cached. The key has to contain everything they depend on, including the rights, but not the name: people with the same rights share a cache. Count real searches in `computed`.
- `forget(id)` deletes a record. It must not come back from the cache either.

**`leaks(search, users, records, today)`** checks **any** search with the same signature. For each record take its vector as the query and ask for `len(records)` results for each user. Return sorted pairs (the user's name, id) without repeats that this user shouldn't have got.

Then the test is tried on three bad searches. The most treacherous is the one with a common cache: the search itself is right there.

## Expected output

```text
Olha ['rules', 'salaries']
Max ['rules']
Vira ['vesna-rules', 'vesna-hr']
in January: ['rules', 'new-rules'] | a year ago: ['rules', 'old-rules']
leaks: []
the same rights, the same cache: 0
other rights are computed anew: 1
forgotten at once: ['rules']
without a filter: 13
only the company: [('Max', 'new-rules'), ('Max', 'old-rules'), ('Max', 'salaries'), ('Olha', 'new-rules'), ('Olha', 'old-rules')]
a common cache: [('Max', 'salaries'), ('Vira', 'rules'), ('Vira', 'salaries')]
the filter after the search leaves 1 of 3
```
