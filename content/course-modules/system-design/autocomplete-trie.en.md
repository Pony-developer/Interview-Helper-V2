Build the serving structure of an autocomplete service: a **trie whose nodes cache their top-k completions**. `createAutocomplete(k)` returns:

- `add(term, count)`: add `count` to the term's total (terms can be added several times). Then, for **every node on the term's path** (the root, then one node per character), update its cached list: remove the term if it's there, insert it with its new total, sort by count (highest first) and then alphabetically, and keep only the first `k` entries.
- `suggest(prefix)`: walk down the trie by the prefix's characters and return that node's cached list as strings `term (count)`, or `[]` if the prefix isn't in the trie. No scanning of the subtree.

## Expected output

```text
"s" -> system design (120), sql join (95), system design interview (80)
"sy" -> system design (120), system design interview (80), systemd (70)
"sql" -> sql join (95), sql index (60), sql injection (60)
"sql i" -> sql index (60), sql injection (60)
"systemd" -> systemd (70)
"x" -> 
after updates:
"s" -> swiftui (200), system design (120), sql index (110)
"sql" -> sql index (110), sql join (95), sql injection (60)
"sw" -> swiftui (200), swift (30)
```
