A realistic task for a Dynamics 365 developer: after a data migration, the same person exists as several contacts. Two contacts belong to the same person if they share an email address, **ignoring case**, also through a chain (A shares an email with B, B with C).

`MergeContacts(contacts)` returns one line per person:

- the name of the person's **first** contact (in input order);
- then all their emails, lower-cased, without duplicates, sorted with `StringComparer.Ordinal`;
- people in the order of their first contact. A contact without emails is a person of its own (just the name).

Use **union-find** over the contact indexes: a `Dictionary<string, int>` from each lower-cased email to the first contact that had it; when another contact has the same email, unite the two. Make the smaller index the root, so each group's root is its first contact. Then collect the emails per root (a `SortedDictionary<int, SortedSet<string>>` keeps both orders for you). The helper `Find` with path compression is ready. The second test is a chain of 10 000 contacts that are all one person.

## Expected output

```text
Olena Koval o.koval@gmail.com olena.k@outlook.com olena@contoso.com
Taras Bondar taras.b@gmail.com taras@fabrikam.com
Iryna Melnyk iryna@contoso.com
Petro Shevchenko
1 10002
```
