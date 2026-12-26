A `for` loop works with lists, dictionaries, files, generators and your own classes, because they all follow one small protocol:

- an **iterable** can give an iterator: `iter(x)`;
- an **iterator** gives the next item: `next(it)`, and raises `StopIteration` when there are none left.

```python
it = iter(["a", "b"])
print(next(it))
print(next(it))
print(next(it, "nothing left"))
```

```text
a
b
nothing left
```

The second argument of `next` is returned instead of raising the exception. The loop `for x in items` does exactly this: takes an iterator, calls `next` until `StopIteration`, and hides it from you.

## An iterator is used up

A list gives a **new** iterator every time, so you can loop over it as often as you like. An iterator is a position in a stream: once it has reached the end, it stays there.

```python
numbers = [3, 1, 2]
squares = (n * n for n in numbers)
print(sum(squares), sum(squares))

pairs = zip("ab", [1, 2])
print(list(pairs), list(pairs))
```

```text
14 0
[('a', 1), ('b', 2)] []
```

`zip`, `map`, `filter`, `enumerate`, `reversed`, open files and generators are all iterators. The second pass finds nothing, **silently**. If you need the items twice, make a list.

## Lazy means "later"

An iterator does its work when you ask for an item, not when you create it:

```python
def load(name):
    print("loading", name)
    return name.upper()

documents = map(load, ["a.txt", "b.txt", "c.txt"])
print("nothing loaded yet")
print(next(documents))
```

```text
nothing loaded yet
loading a.txt
A.TXT
```

This saves memory and time: the third file is never loaded if nobody asks for it. The other side of it: an error also appears later, in the place where the item is used.

## itertools

The standard library has ready-made building blocks:

```python
from itertools import batched, chain, count, islice, takewhile

print(list(batched("abcde", 2)))
print(list(chain([1, 2], [3])))
print(list(islice(count(10, 5), 3)))
print(list(takewhile(lambda n: n < 4, [1, 3, 5, 2])))
```

```text
[('a', 'b'), ('c', 'd'), ('e',)]
[1, 2, 3]
[10, 15, 20]
[1, 3]
```

`batched` is what you need for APIs that accept, say, 100 texts per request. `count` never ends, and `islice` takes a slice of any iterator without building a list first.

Don't change a list while you loop over it: items get skipped. Loop over a copy, or build a new list.
