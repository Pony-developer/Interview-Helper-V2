Implement the three core operations of a binary search tree. `Inorder(root)` prints the values in order, so you can see whether the tree is still a valid BST.

1. `Insert(node, value)`: recursively go left or right and attach a new node at the empty spot. Return the (possibly new) root of the subtree. Ignore duplicates.
2. `Contains(node, value)`: a loop, no recursion needed: go left or right until you find the value or fall off the tree.
3. `Delete(node, value)`: find the node, then handle the three cases: no children, one child (return the other child), or two children (copy the smallest value of the right subtree into the node and delete that value from the right subtree).

The last line shows why balancing matters: inserting 0…999 in order builds a chain of height 1 000.

## Expected output

```text
20 30 35 40 45 50 60 65 70 80
True False False
30 35 40 45 50 60 65 70 80
35 40 45 50 60 65 70 80 | root=50 left=40
35 40 45 60 65 70 80 | root=60
35 40 45 60 65 70 80
height after sorted inserts: 1000, after shuffled: 26
```
