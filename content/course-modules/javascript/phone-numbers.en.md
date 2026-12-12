Users type phones in every way: `067 123 45 67`, `(067)1234567`, `+38 067-123-45-67`, `380671234567`. Write:

- `toE164(text)`: `+380XXXXXXXXX`, or `null` if the input isn't a Ukrainian mobile or landline number (after `0` there must be 9 digits; `38` or `+38` in front is optional; other characters except digits, spaces, brackets, dashes and `+` make it invalid);
- `pretty(e164)`: `+38 (067) 123-45-67`.

## Expected output

```text
067 123 45 67          +380671234567 +38 (067) 123-45-67
(067)1234567           +380671234567 +38 (067) 123-45-67
+38 067-123-45-67      +380671234567 +38 (067) 123-45-67
380671234567           +380671234567 +38 (067) 123-45-67
0441234567             +380441234567 +38 (044) 123-45-67
67 123 45 67           invalid 
+380 67 123 45 67 8    invalid 
067-123-45-6x          invalid 
+1 067 123 45 67       invalid
```
