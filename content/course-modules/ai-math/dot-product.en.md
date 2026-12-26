If you remember one operation from this course, let it be the **dot product**: multiply the corresponding elements and add everything up.

```text
a · b = Σᵢ aᵢbᵢ = a₁b₁ + a₂b₂ + … + aₙbₙ
```

```python
import numpy as np

a = np.array([1.0, 2.0, 3.0])
b = np.array([4.0, 0.0, -1.0])
print(a @ b, sum(x * y for x, y in zip(a.tolist(), b.tolist())))
```

```text
1.0 1.0
```

Two vectors go in, **one number** comes out. In Python it's the operator `@`.

## A weighted sum

A neuron, linear regression and a scoring table all compute a dot product of features and weights:

```python
import numpy as np

features = np.array([54, 2, 7])          # area, rooms, floor
weights = np.array([1200, 5000, -300])   # what each of them adds to the price
print(features @ weights)
```

```text
72700
```

## Length

The dot product of a vector with itself is the sum of squares, so the **length**, or L2 norm, is its square root:

```text
‖a‖ = √(a · a) = √( Σᵢ aᵢ² )
```

Another norm you'll meet is L1, the sum of absolute values: `‖a‖₁ = Σᵢ |aᵢ|`. In training, penalties for large weights use these two norms.

## Angle

The dot product also has a geometric meaning:

```text
a · b = ‖a‖ · ‖b‖ · cos(angle)
```

Divide by the lengths, and only the angle remains. That's **cosine similarity**, the usual measure of how close two embeddings are:

```text
cos(a, b) = (a · b) / (‖a‖ · ‖b‖)
```

```python
import numpy as np

def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

a = np.array([3.0, 4.0])
for name, b in [("same direction", [6, 8]), ("close", [4, 3]), ("right angle", [-4, 3]), ("opposite", [-3, -4])]:
    print(name, cosine(a, np.array(b)).round(2))
```

```text
same direction 1.0
close 0.96
right angle 0.0
opposite -1.0
```

| Cosine | The vectors |
| --- | --- |
| 1 | point the same way |
| 0 | are perpendicular (**orthogonal**): nothing in common |
| −1 | point in opposite directions |

The numbers have no absolute meaning. For one model 0.8 is a close match, for another it's an average pair of texts. Choose a threshold on your own data.

## Normalized vectors

A vector divided by its length has length 1 and the same direction. For such **unit** vectors three things agree:

- the dot product **is** the cosine;
- the nearest by distance is the most similar by cosine, because `‖a − b‖² = 2 − 2·(a · b)`;
- the search needs only a multiplication, which computers do very fast.

```python
import numpy as np

a, b = np.array([3.0, 4.0]), np.array([4.0, 3.0])
a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
print(a, (a @ b).round(4))
print((np.linalg.norm(a - b) ** 2).round(4), (2 - 2 * (a @ b)).round(4))
```

```text
[0.6 0.8] 0.96
0.08 0.08
```

Many embedding models return unit vectors already. If yours doesn't, normalize them once, before you store them. Otherwise a long vector wins the search by the dot product just because it's long.

## Many dimensions are strange

Take two random directions in a space with 1000 dimensions: they are almost always nearly perpendicular. So there's room for a huge number of different meanings. (Real embeddings aren't spread so evenly: in some models even unrelated texts have a cosine well above zero. One more reason to choose the threshold on your data.)

```python
import numpy as np

rng = np.random.default_rng(0)
for size in (2, 100, 10_000):
    a, b = rng.normal(size=(2, 2000, size)) if size < 1000 else rng.normal(size=(2, 200, size))
    cosines = (a * b).sum(axis=1) / (np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1))
    print(size, "typical |cos| =", np.abs(cosines).mean().round(3))
```

```text
2 typical |cos| = 0.645
100 typical |cos| = 0.08
10000 typical |cos| = 0.007
```
