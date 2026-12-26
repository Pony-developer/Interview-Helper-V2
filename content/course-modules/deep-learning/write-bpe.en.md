Write a BPE tokenizer on bytes, the same as in GPT models.

- `merge(ids, pair, new)`: replace each pair with the number `new`, going from left to right. Pairs don't overlap: from `[1, 1, 1, 2]` with the pair `(1, 1)` you get `[9, 1, 2]`;
- `train(text, count)`: begin with the bytes of the text, `list(text.encode())`. Up to `count` times find the most frequent pair of neighbours (if there are several, the smallest one, as Python compares tuples) and replace it with a new number: 256, 257, … Return the dictionary `{pair: number}` in the order of learning. If there are no pairs left, stop;
- `encode(text, merges)`: bytes, and then all the merges in the same order;
- `token_bytes(token, merges)`: what bytes a token consists of. A merged token consists of two others, and those may be merged too;
- `decode(ids, merges)`: join the bytes and decode them with `errors="replace"`.

Look in the output at the last lines: how many tokens the same number of characters takes in English and in Ukrainian, if the tokenizer was trained on English, and what one token out of half a letter looks like. That's where the strange character `�` in the answers of chats comes from.

## Expected output

```text
[('lo', 256), ('low', 257), (' low', 258), (' lowe', 259)]
ties go to the smaller pair: [(97, 98)]
no pairs left: {(97, 97): 256}
bytes: 546 | tokens: 154 | merges: 60
 the model -> [' the m', 'odel']
 tokens -> [' token', 's']
 zebra -> [' ', 'z', 'e', 'b', 'r', 'a']
any text comes back: True
the same length, another price: 4 15
half of a letter: �
```
