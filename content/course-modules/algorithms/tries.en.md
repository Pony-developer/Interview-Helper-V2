A **trie** (prefix tree, from "re*trie*val") stores strings character by character: each edge is a character, each path from the root spells a prefix, and nodes are marked where a whole word ends.

```text
            (root)
           /      \
          c        d
          |        |
          a        o*        * = a word ends here
        /   \      |
       r*    t*    g*
     / | \
    d* e* t*
       |
       f
       |
       u
       |
       l*
```

Words: car, card, care, careful, cart, cat, do, dog.

## The node

```csharp
class TrieNode
{
    public Dictionary<char, TrieNode> Children = new Dictionary<char, TrieNode>();
    public bool IsWord;
    public int Count;            // optional: how many words pass through here
}
```

For lowercase English, `TrieNode[26]` indexed by `c - 'a'` is faster and is the classic interview version; a dictionary handles any alphabet.

## Operations

```csharp
void Insert(string word)
{
    var node = root;
    foreach (var c in word)
    {
        TrieNode next;
        if (!node.Children.TryGetValue(c, out next)) node.Children[c] = next = new TrieNode();
        node = next;
    }
    node.IsWord = true;
}

TrieNode Find(string prefix)          // the node at the end of the prefix, or null
{
    var node = root;
    foreach (var c in prefix)
        if (!node.Children.TryGetValue(c, out node)) return null;
    return node;
}

bool Contains(string word) => Find(word)?.IsWord == true;
bool StartsWith(string prefix) => Find(prefix) != null;
```

All are **O(L)** for a string of length L, no matter how many words are stored.

## What tries are good at

| Task | How |
| --- | --- |
| autocomplete | find the prefix's node, then DFS below it (alphabetical if children are visited in order) |
| count words with a prefix | keep a `Count` in each node |
| longest common prefix of all words | walk down while a node has exactly one child and isn't a word end |
| word search in a grid for many words | walk the trie together with the grid DFS; stop as soon as no word has this prefix |
| spell checking, "words within one edit" | DFS over the trie with a budget of edits |
| IP routing (longest prefix match) | a binary trie over the bits of addresses |
| replace words by their shortest root | walk each word down until the first word end |

## Costs and alternatives

- Memory: up to (total characters) nodes, each with a dictionary or an array. Tries can be **heavy**. Compressed tries (radix trees) merge chains of single children into one edge.
- If you only need exact lookups, a `HashSet<string>` is simpler and smaller.
- A **sorted array of strings** plus binary search also answers prefix queries: all words with prefix p form a contiguous block starting at `LowerBound(p)`.

## In the real world

Search boxes with suggestions, the router of web frameworks (ASP.NET Core matches routes with a tree of segments), keyword filters, T9 predictive text, and the "did you mean" of search engines.
