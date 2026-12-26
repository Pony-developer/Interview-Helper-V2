A **vector** is an ordered list of numbers. You can see it in two ways, and both are right:

- a **row of data**: a flat is (area, rooms, floor) = (54, 2, 7);
- an **arrow** in space: from the origin to the point (54, 2, 7).

The first tells what's inside. The second lets us speak about length, distance and direction, even in a space of 1536 dimensions that nobody can imagine.

## Embeddings

A model turns a text into a vector, an **embedding**, so that texts with a similar meaning get vectors that lie close together. Search by meaning, clustering, recommendations and RAG all rest on this.

Real embeddings have hundreds or thousands of numbers, and a single one says little. In the examples there will be two or three, so that you can check them by hand.

## Two operations

Vectors of the same length can be **added**, and a vector can be **multiplied by a number**. Both work element by element:

```python
import numpy as np

a = np.array([1.0, 2.0])
b = np.array([3.0, -1.0])

print(a + b)
print(2 * a)
print(a - b)
print([1.0, 2.0] + [3.0, -1.0])      # plain lists are joined, not added
```

```text
[4. 1.]
[2. 4.]
[-2.  3.]
[1.0, 2.0, 3.0, -1.0]
```

**NumPy** is the library for such calculations. An array holds numbers of one type, and an operation applies to all of them at once, in fast compiled code. You'll study it in detail in the next courses; here `np.array`, `@` and a few functions will do.

As arrows: `a + b` means "walk along a, then along b"; `2a` is twice as long in the same direction; `−a` looks the opposite way; and `a − b` is the arrow **from b to a**.

## Mixing vectors

Nearly everything in linear algebra is built from one step: multiply vectors by numbers and add them up. It's a **linear combination**:

```python
import numpy as np

good = np.array([0.9, 0.1])
bad = np.array([-0.8, 0.2])
mix = 0.75 * good + 0.25 * bad
print(mix)

reviews = np.array([[0.9, 0.1], [0.7, 0.3], [-0.4, 0.2]])
print(reviews.mean(axis=0))
```

```text
[0.475 0.125]
[0.4 0.2]
```

The mean of vectors is a linear combination with equal weights. It's the simplest way to get one vector for a long text from the vectors of its parts. **Attention** in language models is a linear combination too, whose weights the model computes itself.

## How far apart

The distance between two points is the length of the arrow between them, by Pythagoras:

```text
‖a − b‖ = √( Σᵢ (aᵢ − bᵢ)² )
```

```python
import numpy as np

cat = np.array([0.9, 0.8])
kitten = np.array([0.8, 0.9])
car = np.array([0.1, -0.7])
print(np.linalg.norm(cat - kitten).round(3), np.linalg.norm(cat - car).round(3))
```

```text
0.141 1.7
```

The formula is the same for two dimensions and for two thousand. That's the power of algebra: intuition comes from a drawing on paper, and the calculation doesn't care about the number of dimensions.
