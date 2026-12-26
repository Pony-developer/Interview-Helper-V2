Titles copied from documents arrive with stray spaces, and a web address needs a clean form of them. Turn the raw title into:

- `title`: without spaces at the ends and with exactly **one** space between words;
- `slug`: the title in lower case, without `:`, `(` and `)`, with `-` instead of spaces;
- `preview`: the first 24 characters of the title and the character `…`.

Then count the words of the title and check whether it ends with `Edition)`. No loops are needed: string methods and a slice are enough.

## Expected output

```text
'Retrieval-Augmented Generation: A Practical Guide (2nd Edition)'
retrieval-augmented-generation-a-practical-guide-2nd-edition
Retrieval-Augmented Gene…
Words: 7
Ends with an edition: True
```
