1. `Write(node, sb)`: serialize in **preorder**, writing `#` for every missing child, each token followed by a comma. `Serialize` already trims the last comma. The tree `[1,2,3,null,null,4,5]` becomes `1,2,#,#,3,4,#,#,5,#,#`.
2. `Read(tokens)`: rebuild the tree from the queue of tokens with the same preorder recursion: take a token; `#` means `null`; otherwise create the node, then read its left subtree, then its right subtree. The program checks that serializing the rebuilt tree gives the same text, including negative values.
3. `Lca(node, p, q)`: the lowest common ancestor of the nodes with values `p` and `q` (both are in the tree, values are unique). If the current node is `null` or is `p` or `q`, return it. Otherwise look in both subtrees: if both return something, the current node is the split point; otherwise pass up whichever side found something.

## Expected output

```text
1,2,#,#,3,4,#,#,5,#,#
True
[#] True
-10,20,#,-40,#,#,30,50,#,#,#
3 5 5 3 0
```
