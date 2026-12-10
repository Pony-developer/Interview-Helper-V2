Write `render(template, data)`:

- `{{ user.name }}` inserts a value by a path; spaces are optional, missing values give an empty string;
- `{{ price | upper }}` applies a filter: `upper`, `lower` or `trim`; an unknown filter is ignored;
- `\{{ x }}` with a backslash is left as it is, without the backslash.

## Expected output

```text
Hi, Ann! You have 0 messages.
JS COURSE / js course
Write {{ title }} to get js course
|ann
```
