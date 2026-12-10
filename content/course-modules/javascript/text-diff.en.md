Git shows changes as lines with `+` and `-`. Write `diff(oldLines, newLines)`, which returns an array of lines beginning with `"  "` (unchanged), `"- "` (removed) or `"+ "` (added).

The longest possible common part must stay unchanged (the **longest common subsequence**, dynamic programming). Where there's a choice, removed lines go before added ones.

## Expected output

```text
  milk
- bread
+ butter
  eggs
+ coffee
  tea
---
- a |   b |   c | - d | + x | + a
[ '+ new' ] [ '- old' ] []
```
