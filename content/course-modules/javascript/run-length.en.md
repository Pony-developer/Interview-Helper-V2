Run-length encoding replaces a run of identical characters with one character and a number. A single character has no number.

Write `encode(text)`: `"aaabcc"` → `"a3bc2"`, and `decode(text)`, which restores the original. The text has no digits. Numbers may have more than one digit.

## Expected output

```text
"a3bc2" true
"abc" true
"" true
"z12" true
"м2и2р" true
xxxyyyyyyyyyy
```
