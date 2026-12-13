Most string interview problems aren't about fancy algorithms but about combining the basic techniques from earlier modules.

## A toolbox

| Technique | Problems |
| --- | --- |
| **count array** `int[26]` / `int[128]` | anagrams, permutation in a string, first unique character, ransom note |
| **two pointers** | palindromes, reversing words, comparing with backspaces, merging strings |
| **sliding window** | longest substring without repeats, minimum window containing t, all anagrams of p in s |
| **hash map / set** | grouping anagrams, isomorphic strings, word patterns, repeated DNA sequences |
| **stack** | valid parentheses, decoding `3[a2[c]]`, removing adjacent duplicates, simplifying paths |
| **DP** | edit distance, LCS, palindromic substrings, word break, regex matching |
| **trie** | autocomplete, word search II, longest common prefix |
| **rolling hash / KMP** | substring search, repeated substrings, shortest palindrome |

## The minimum window substring

The hardest common sliding-window problem: the shortest part of s that contains all characters of t (with repeats). Keep `need[c]` (how many of c are still missing; negative means extra) and a single counter `missing`:

1. Move `right`; if `s[right]` was needed (`need > 0`), `missing−−`; always `need[s[right]]−−`.
2. While `missing == 0`, the window is valid: record it, then move `left` and give its character back (`need++`; if that made it positive, `missing++`).

O(|s| + |t|). The single `missing` counter avoids comparing two count arrays at every step.

## Parsing and validation

Interviewers like "validate an IPv4 address", "parse a number", "evaluate a simple expression". Write a small, careful loop instead of a clever regex, and enumerate the edge cases first: empty parts (`1..2.3`), leading zeros (`01`), out of range (`256`), signs, extra separators at the ends, letters. `string.Split` keeps empty entries by default, which helps catch `1..2.3`.

## Building strings efficiently

- `StringBuilder` for anything assembled in a loop.
- `string.Join(", ", items)` instead of appending separators and trimming the last one.
- `new string(chars)` from a `char[]` you modified in place.
- `string.Concat(IEnumerable<string>)`, `string.Create` (.NET Core) for zero-copy building.

## Run-length encoding

```csharp
for (int i = 0; i < s.Length; )
{
    int j = i;
    while (j < s.Length && s[j] == s[i]) j++;      // the run s[i..j)
    sb.Append(s[i]);
    if (j - i > 1) sb.Append(j - i);
    i = j;
}
```

The "run" loop (`j` scans while the character stays the same, then `i = j`) appears in counting groups, compressing, "count and say", and splitting by changes.

## Unicode, culture and comparisons

- `ToLowerInvariant` / `ToUpperInvariant` for technical case folding; the culture-aware versions can surprise you (the Turkish dotless `ı`).
- `StringComparison.OrdinalIgnoreCase` for case-insensitive keys and identifiers.
- Surrogate pairs and combining characters: `"é"` may be one or two `char`s. For user-visible text use `StringInfo` / `EnumerateRunes` (.NET Core). In interviews, state your assumption ("ASCII letters") out loud.
