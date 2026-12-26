A variable in Python is a **name attached to a value**, not a box that holds one. Assignment attaches the name; it never copies the value.

```python
a = [1, 2]
b = a          # a second name for the same list
b.append(3)
print(a, a is b)

b = [1, 2, 3]  # now b is attached to another list
print(a == b, a is b)
```

```text
[1, 2, 3] True
True False
```

`==` asks "are the values equal?", `is` asks "is it the same object?". Use `is` for one thing in everyday code: `x is None`.

## Types belong to values

A name can point to a number now and to a string later: typing is **dynamic**. But Python never guesses how to mix types: typing is **strong**.

```python
count = 3
print(type(count), type(3.0), type("3"), type(True), type(None))
print("Total: " + str(count))
print(int("42") + 1, float("0.5"))
```

```text
<class 'int'> <class 'float'> <class 'str'> <class 'bool'> <class 'NoneType'>
Total: 3
43 0.5
```

`"Total: " + count` would raise a `TypeError`. `None` means "no value"; it's what a function returns when it returns nothing.

## Numbers

| Expression | Result | Note |
| --- | --- | --- |
| `7 / 2` | `3.5` | always a float |
| `7 // 2` | `3` | rounds down |
| `-7 // 2` | `-4` | down, not towards zero |
| `7 % 3` | `1` | remainder |
| `2 ** 10` | `1024` | power |
| `1_000_000` | `1000000` | underscores for the reader |

An `int` has no upper limit. A `float` is a 64-bit binary number, so decimal fractions are approximate:

```python
import math

print(2 ** 100)
print(0.1 + 0.2, 0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))
print(round(2.5), round(3.5))
```

```text
1267650600228229401496703205376
0.30000000000000004 False
True
2 4
```

Compare floats with `math.isclose`, never with `==`. And note that `round` sends an exact half to the **even** neighbour. For money that has to add up to the cent, use `decimal.Decimal("0.10")` or count whole cents.

## Several names at once

```python
width, height = 1024, 768
width, height = height, width   # swap
total = 0
total += width                  # the same as total = total + width
print(width, height, total)
```

```text
768 1024 768
```

There is no `total++`: use `total += 1`.
