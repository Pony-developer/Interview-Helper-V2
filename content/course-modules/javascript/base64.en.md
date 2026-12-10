Without `btoa`, `atob` and `toBase64`, write:

- `toBase64(bytes)` for a `Uint8Array`. Take three bytes (24 bits) and split them into four groups of 6 bits; each group is an index in the alphabet. If one or two bytes are missing at the end, add `==` or `=`;
- `fromBase64(text)`, which returns a `Uint8Array`.

## Expected output

```text
"" true
"TQ==" true
"TWE=" true
"TWFu" true
"SGVsbG8sINGB0LLRltGCISDwn5iA" true
Uint8Array(3) [ 0, 255, 128 ]
```
