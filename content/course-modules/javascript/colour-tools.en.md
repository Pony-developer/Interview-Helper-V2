Write:

- `hexToRgb("#1d4ed8")` → `{ r, g, b }`; the short form `#fa0` is allowed;
- `rgbToHex({ r, g, b })` → `"#1d4ed8"` (lower case, two digits each);
- `rgbToHsl({ r, g, b })` → `{ h, s, l }`, rounded to whole numbers (degrees and percents);
- `contrast(hexA, hexB)`: the WCAG contrast ratio rounded to 2 decimals.

For contrast: every channel `c / 255` becomes linear: `c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4`. The luminance is `0.2126 R + 0.7152 G + 0.0722 B`, and the ratio is `(L1 + 0.05) / (L2 + 0.05)` with the lighter colour on top.

## Expected output

```text
{ r: 29, g: 78, b: 216 } { r: 255, g: 170, b: 0 }
#1d4ed8 #000aff
{ h: 224, s: 76, l: 48 } { h: 0, s: 0, l: 50 } { h: 0, s: 100, l: 50 }
#000000 on #ffffff 21 readable
#777777 on #ffffff 4.48 too pale
#1d4ed8 on #ffffff 6.7 readable
#ffffff on #ffffff 1 too pale
```
