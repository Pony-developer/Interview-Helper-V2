Interviewers love short programs with a surprise. Cover the output and guess before you look.

## One list for everybody

```python
def add(item, items=[]):
    items.append(item)
    return items

print(add(1), add(2))
```

```text
[1, 2] [1, 2]
```

The default value is created **once**, when the function is defined, and both results are the same list. Write `items=None` and create the list inside.

```python
rows = [[0] * 2] * 2
rows[0][0] = 1
print(rows)
```

```text
[[1, 0], [1, 0]]
```

`* 2` repeated the reference, not the list. Use `[[0] * 2 for _ in range(2)]`.

## Names and values

```python
a = [1, 2]
b = a
a += [3]
print(b)
a = a + [4]
print(b, a is b)
```

```text
[1, 2, 3]
[1, 2, 3] False
```

For a list `+=` changes it in place, while `a + [4]` makes a new one.

```python
x = 10

def show():
    print(x)
    x = 20

try:
    show()
except UnboundLocalError as error:
    print(type(error).__name__)
```

```text
UnboundLocalError
```

An assignment anywhere in a function makes the name local in the **whole** function.

## Comparisons

```python
print(1 < 3 < 2, (1 < 3) < 2)
print(True + True, isinstance(True, int))
print([] == False, bool([]), not [])
print(0.1 + 0.2 == 0.3, round(2.5), round(3.5))
print({1: "a", 1.0: "b", True: "c"})
```

```text
False True
2 True
False False True
False 2 4
{1: 'c'}
```

- `a < b < c` means `a < b and b < c`;
- `bool` is a kind of `int`, and `1`, `1.0` and `True` are equal with equal hashes, so it's one key;
- an empty list is false in a condition, but not equal to `False`;
- `round` goes to the nearest **even** number when it's exactly halfway.

## Changed while looping

```python
numbers = [2, 4, 6, 7]
for n in numbers:
    if n % 2 == 0:
        numbers.remove(n)
print(numbers)
```

```text
[4, 7]
```

After a removal the rest moves left, and the loop skips one. A dictionary raises a `RuntimeError` in the same situation.

## Order of things

```python
def f():
    try:
        return "try"
    finally:
        print("finally")

print(f())
print([n for n in range(3)], (n for n in range(3)).__class__.__name__)
print("a" or 1 / 0, [] or "default", 0 and 1 / 0)
```

```text
finally
try
[0, 1, 2] generator
a default 0
```

`or` returns the first true operand, `and` the first false one, and what follows isn't evaluated at all.

## The strangest one

```python
t = ([1],)
try:
    t[0] += [2]
except TypeError as error:
    print(error)
print(t)
```

```text
'tuple' object does not support item assignment
([1, 2],)
```

`+=` first changed the list, and then tried to put it back into the tuple. So there's an error, **and** the list has changed.

On an interview reason aloud: which objects exist, which names refer to them, and when the code runs. That's worth more than the right guess.
