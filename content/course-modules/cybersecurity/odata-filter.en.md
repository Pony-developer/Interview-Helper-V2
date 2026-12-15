A search page of a web resource lets the user pick conditions, and builds the `$filter` of a Dataverse Web API query from them. The starter glues the text together and is open to injection. Write a safe `buildFilter(criteria)`.

Each condition is `{ field, op, value }`. Conditions are joined with ` and `.

- **Fields** come from an allow-list with a type: `name` is text, `statecode` and `revenue` are numbers, `_parentaccountid_value` is a GUID. Any other field: throw `Error("unknown field <field>")`. Use `Object.hasOwn`, so that `toString` or `__proto__` aren't "known".
- **Comparison operators** `eq`, `ne`, `gt`, `ge`, `lt`, `le` give `field op value`.
- **Text functions** `contains`, `startswith`, `endswith` give `op(field,value)` and work only on text fields; otherwise throw `Error("<op> works only on text")`.
- Any other operator: `Error("unknown operator <op>")`. Check the field first, then the operator.
- **Values**:
  - text must be a string; write it in single quotes, doubling every `'` inside; otherwise `Error("<field> needs text")`;
  - a number must be a finite `number` (not a string), written as is; otherwise `Error("<field> needs a number")`;
  - a GUID must be a string matching `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` (hex digits, any case), written without quotes in lower case; otherwise `Error("<field> needs a GUID")`.

## Expected output

```text
OK: name eq 'O''Brien & Sons'
OK: startswith(name,'Contoso') and statecode eq 0
OK: name eq 'x'' or name ne ''y'
Rejected: revenue needs a number
OK: _parentaccountid_value eq 5f1a2b3c-0000-4d4e-8f90-a1b2c3d4e5f6
Rejected: _parentaccountid_value needs a GUID
OK: revenue ge 1000000 and contains(name,'100%')
Rejected: unknown field password
Rejected: contains works only on text
Rejected: unknown operator eq or 1 eq 1
```
