"Does the pattern occur in the text, and where?" is the core string problem: Ctrl+F, `grep`, log search, virus scanners, DNA analysis.

## The naive search

Try every starting position and compare character by character:

```csharp
for (int i = 0; i + m <= n; i++)
{
    int j = 0;
    while (j < m && text[i + j] == pattern[j]) j++;
    if (j == m) return i;
}
```

Usually fast, because mismatches happen early. But the worst case is **O(n · m)**: text `aaaa…a`, pattern `aaa…ab`: every position matches m − 1 characters before failing. .NET's `IndexOf` is a vectorised version of this idea, which is fine for everyday use.

## Knuth–Morris–Pratt (KMP): never move back in the text

After a mismatch, the naive search forgets everything it just matched. KMP remembers: if the last j characters matched, the pattern's own structure tells us how many of them can be reused.

**The prefix function** `lps[i]`: the length of the longest **proper prefix** of `pattern[0..i]` that is also a **suffix** of it (a "border").

```text
pattern:  a b a b c a b a b
lps:      0 0 1 2 0 1 2 3 4
```

`lps[8] = 4`: "abab" is both a prefix and a suffix of "ababcabab".

When `text[i]` mismatches `pattern[j]`, the last j characters of the text equal `pattern[0..j)`. Its longest border, `lps[j − 1]`, is the longest prefix of the pattern that is still matched, so continue from `j = lps[j − 1]` without moving i back:

```csharp
for (int i = 0, j = 0; i < text.Length; )
{
    if (text[i] == pattern[j])
    {
        i++; j++;
        if (j == pattern.Length) { found.Add(i - j); j = lps[j - 1]; }
    }
    else if (j > 0) j = lps[j - 1];
    else i++;
}
```

Building `lps` uses the same idea on the pattern itself. Total: **O(n + m)**, guaranteed.

## Rabin–Karp: compare hashes

Hash the pattern; slide a window of the same length over the text, updating its hash in O(1) (a **rolling hash**). Only when the hashes match, compare the characters.

```text
hash("abc") = (a·B² + b·B + c) mod P
slide right: hash = ((hash − a·B²) · B + d) mod P    → hash("bcd")
```

- Expected O(n + m); worst case O(n · m) if hashes collide a lot (choose a large prime modulus, or use two moduli).
- Shines when searching for **many patterns of the same length** at once (put their hashes in a set), for **repeated substrings**, and for comparing substrings in O(1) after O(n) preprocessing (prefix hashes).
- Uses: plagiarism detection, the "longest duplicate substring" (binary search on the length + rolling hash), rsync's block matching.

## Other algorithms worth naming

| Algorithm | Idea | Use |
| --- | --- | --- |
| Z-algorithm | `z[i]` = the longest common prefix of s and s[i..] | the same tasks as KMP, sometimes simpler |
| Boyer–Moore | compare from the end of the pattern, skip ahead on mismatches | fast in practice, used by `grep`-like tools |
| Aho–Corasick | a trie of many patterns with failure links (KMP on a trie) | searching thousands of keywords at once |
| suffix array / tree | all suffixes, sorted | many queries on one fixed text |
| Manacher | palindromes around every centre in O(n) | the longest palindromic substring |

## In .NET

- `text.IndexOf(pattern, StringComparison.Ordinal)` for exact technical search; the overload without a comparison is culture-sensitive and slower.
- `StartsWith` and `EndsWith` with a string are culture-sensitive by default too, but `Contains` is ordinal. All of them take a `StringComparison`: write it explicitly and you won't have to remember.
- `SearchValues<string>` (.NET 9+) with `IndexOfAny` searches for many words at once, vectorised: the everyday answer where theory says Aho–Corasick.
- `Regex` (with `RegexOptions.Compiled` or source generators) for patterns; beware catastrophic backtracking on nested quantifiers like `(a+)+`. For patterns or input you don't control, set a match timeout or use `RegexOptions.NonBacktracking` (.NET 7+), which guarantees linear time.
