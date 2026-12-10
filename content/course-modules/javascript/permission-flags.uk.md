Напишіть клас `Permissions` зі статичними прапорцями `READ = 1`, `WRITE = 2`, `SHARE = 4`, `ADMIN = 8`, який тримає всі права в одному числі:

- `grant(...flags)`, `revoke(...flags)` і `toggle(flag)` повертають `this`;
- `has(...flags)`: чи ввімкнено **всі**;
- `list()`: масив назв малими літерами в порядку вище;
- гетер `value` і статичний `Permissions.from(number)`.

## Очікуваний вивід

```text
5 [ 'read', 'share' ]
true false true
2 [ 'write' ]
[ 'read', 'share', 'admin' ] 2
```
