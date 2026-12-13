Build a trie with prefix counting and autocomplete. Each `TrieNode` has `Children` (a dictionary by character), `IsWord`, and `Count`: how many stored words pass through the node.

1. `Insert(word)`: if the word is already stored, do nothing (so duplicates aren't counted twice). Otherwise walk down from the root, creating missing children, and increase `Count` on the root and on every node along the way. Mark the last node `IsWord`.
2. `Find(prefix)`: walk down one character at a time; return `null` as soon as a character is missing, otherwise the node at the end. `Contains` and `CountWithPrefix` are built on it.
3. `Collect(node, current, result, limit)`: a DFS that adds the words below `node` to `result` in **alphabetical** order (visit the children sorted by character) and stops once `result` has `limit` words. `current` holds the letters so far: append a character before going down and remove it (`current.Length--`) after.

## Expected output

```text
True False True False
5 6 2 0 8
car,card,care
do,dog
[]
```
