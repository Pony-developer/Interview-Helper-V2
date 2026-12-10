Write the class `Autocomplete` on a **prefix tree** (trie): every node keeps a `Map` of the next letters.

- `add(word, weight = 1)`: adding a word again increases its weight;
- `suggest(prefix, limit = 3)`: words with this beginning, the heaviest first, and by the alphabet if equal (compare with `<`);
- `has(word)`: was exactly this word added?

Case doesn't matter: everything is stored in lower case.

## Expected output

```text
[ 'javascript', 'jacket', 'java' ]
[ 'javascript', 'java' ] []
[ 'javascript', 'jacket' ]
true false true
[ 'jazz' ]
```
