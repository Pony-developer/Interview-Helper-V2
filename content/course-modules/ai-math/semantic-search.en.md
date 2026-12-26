Search by meaning compares the vector of a query with the vectors of all documents. Write its core with NumPy.

- `normalize(matrix)`: each row is one vector; divide it by its length. A row of zeros can't have a direction: leave it as it is, without a warning about division by zero. Don't change the array you were given;
- `search(query, documents, k)`: return the `k` best pairs `(row number, cosine similarity)`, the most similar first. If the similarities are equal, the smaller row number goes first.

Do it without a loop over the documents: `matrix @ vector` computes the dot product of every row with the vector.

`np.linalg.norm(matrix, axis=1, keepdims=True)` gives the lengths of the rows as a column, and `np.argsort(x, kind="stable")` gives the positions in ascending order.

Compare "cat" and "kitten" in the result: the second vector is half as long, but it points almost the same way.

## Expected output

```text
[1.0, 1.0, 1.0, 1.0, 1.0, 0.0]
cat [('cat', 1.0), ('kitten', 1.0), ('dog', 0.924)]
vehicle [('truck', 0.994), ('car', 0.994)]
opposite [('(empty)', 0.0), ('truck', -0.133), ('car', -0.155), ('dog', -0.886), ('cat', -0.995), ('kitten', -0.997)]
[0.9, 0.8, 0.1]
```
