Збудуйте мініатюрне сховище «ключ-значення» на LSM-дереві. `createStore(memtableLimit)` повертає об'єкт із такими методами:

- `put(key, value)` і `remove(key)` пишуть у **memtable** (словник у пам'яті). `remove` записує **надгробок** (tombstone), а не видаляє. Якщо після запису memtable містить `memtableLimit` ключів, **скиньте** її: перетворіть на SSTable (масив пар `[key, value]`, відсортований за ключем), поставте на початок списку SSTable (найновіша перша) і почніть нову порожню memtable.
- `get(key)` шукає в memtable, потім у SSTable від найновішої до найстарішої (бінарним пошуком усередині кожної, бо вони відсортовані). Перше знайдене виграє. Поверніть значення або `null`, якщо ключа немає чи його найновіший запис — надгробок.
- `describe()` повертає `memtable: <entries> | sstables: [<entries>] [<entries>] …`, найновіша SSTable перша. Записи мають вигляд `key=value` у порядку ключів через пробіл; надгробок показується як `(tombstone)`.
- `compact()` зливає всі SSTable в одну: для кожного ключа залишає значення з найновішої SSTable, відкидає ключі, чиє найновіше значення — надгробок, і сортує за ключем. Memtable не чіпається.

## Очікуваний вивід

```text
apple=10 banana=null cherry=3 date=4 elder=5 fig=null
memtable: elder=5 | sstables: [apple=10 banana=(tombstone) date=4] [apple=1 banana=2 cherry=3]
memtable: elder=5 | sstables: [apple=10 cherry=3 date=4]
apple=10 banana=null cherry=3 date=4 elder=5 fig=null
```
