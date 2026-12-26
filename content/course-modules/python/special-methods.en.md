Operators and built-in functions call methods with double underscores. Define them, and your objects work with `print`, `len`, `in`, `for` and `+` like the built-in ones.

```python
class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __repr__(self):
        return f"Playlist({self.songs!r})"

    def __len__(self):
        return len(self.songs)

    def __getitem__(self, index):
        return self.songs[index]

    def __contains__(self, song):
        return song.lower() in (s.lower() for s in self.songs)

    def __add__(self, other):
        return Playlist(self.songs + other.songs)

mix = Playlist(["Intro"]) + Playlist(["Outro", "Bonus"])
print(mix, len(mix), mix[-1], "OUTRO" in mix)
print([song[0] for song in mix], bool(Playlist([])))
```

```text
Playlist(['Intro', 'Outro', 'Bonus']) 3 Bonus True
['I', 'O', 'B'] False
```

| You write | Python calls |
| --- | --- |
| `repr(x)`, the REPL, lists | `__repr__`, for developers |
| `str(x)`, `print(x)` | `__str__`, or `__repr__` if there is none |
| `a == b`, `hash(a)` | `__eq__`, `__hash__` |
| `a < b`, `sorted` | `__lt__` |
| `a + b`, `a * 2`, `2 * a` | `__add__`, `__mul__`, `__rmul__` |
| `a @ b` | `__matmul__`: matrix product, dot product |
| `for x in a` | `__iter__` |
| `a()` | `__call__` |

Always write `__repr__`: it's what you see in logs and in a debugger. An operator that doesn't know the other type should `return NotImplemented`, not raise: then Python tries the other operand, and reports a `TypeError` itself. This is how NumPy arrays let you write `a * 2 + b`.

## Inheritance

A child class gets everything from its parent and may replace parts. `super()` calls the parent's version:

```python
class Model:
    def __init__(self, name):
        self.name = name

    def answer(self, prompt):
        raise NotImplementedError

    def describe(self):
        return f"{self.name}: {self.answer('Hi')}"

class Echo(Model):
    def answer(self, prompt):
        return prompt

class Shouting(Echo):
    def answer(self, prompt):
        return super().answer(prompt).upper() + "!"

for model in [Echo("echo"), Shouting("loud")]:
    print(model.describe())
print(isinstance(model, Model), [c.__name__ for c in Shouting.__mro__])
```

```text
echo: Hi
loud: HI!
True ['Shouting', 'Echo', 'Model', 'object']
```

The last list is the **method resolution order**: where Python looks for an attribute, from left to right. With several parents it decides who goes first.

To make sure that children implement `answer`, inherit from `abc.ABC` and mark the method with `@abstractmethod`: then a class without it can't be created at all.

## Duck typing and composition

Python rarely asks "which class are you?". If an object has the method, it will do; that's **duck typing**, and it means you need inheritance less often than in Java or C#.

Prefer **composition**: a bot *has* an index and a model, so pass them to `__init__`. Inherit only when the child really *is* a kind of the parent.
