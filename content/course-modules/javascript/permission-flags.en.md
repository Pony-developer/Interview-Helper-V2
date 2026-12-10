Write the class `Permissions` with the static flags `READ = 1`, `WRITE = 2`, `SHARE = 4`, `ADMIN = 8`, which keeps all the rights in one number:

- `grant(...flags)`, `revoke(...flags)` and `toggle(flag)` return `this`;
- `has(...flags)`: are **all** of them on?
- `list()`: an array of names in lower case, in the order above;
- the getter `value` and the static `Permissions.from(number)`.

## Expected output

```text
5 [ 'read', 'share' ]
true false true
2 [ 'write' ]
[ 'read', 'share', 'admin' ] 2
```
