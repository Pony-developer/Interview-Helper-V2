Оператори та вбудовані функції викликають методи з подвійним підкресленням. Визначте їх, і ваші об'єкти працюватимуть із `print`, `len`, `in`, `for` та `+`, як вбудовані.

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

| Ви пишете | Python викликає |
| --- | --- |
| `repr(x)`, REPL, списки | `__repr__`, для розробників |
| `str(x)`, `print(x)` | `__str__` або `__repr__`, якщо першого немає |
| `a == b`, `hash(a)` | `__eq__`, `__hash__` |
| `a < b`, `sorted` | `__lt__` |
| `a + b`, `a * 2`, `2 * a` | `__add__`, `__mul__`, `__rmul__` |
| `a @ b` | `__matmul__`: добуток матриць, скалярний добуток |
| `for x in a` | `__iter__` |
| `a()` | `__call__` |

Завжди пишіть `__repr__`: саме його ви бачите в журналах і налагоджувачі. Оператор, який не знає іншого типу, має робити `return NotImplemented`, а не кидати виняток: тоді Python спробує другий операнд і сам повідомить про `TypeError`. Саме так масиви NumPy дають писати `a * 2 + b`.

## Успадкування

Дочірній клас отримує все від батьківського й може замінити частину. `super()` викликає батьківську версію:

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

Останній список — це **порядок розв'язання методів** (MRO): де Python шукає атрибут, зліва направо. Коли батьків кілька, саме він вирішує, хто перший.

Щоб нащадки точно реалізували `answer`, успадкуйте від `abc.ABC` і позначте метод `@abstractmethod`: тоді об'єкт класу без нього взагалі не створити.

## Качина типізація та композиція

Python рідко питає «якого ти класу?». Якщо об'єкт має потрібний метод, він підходить; це **качина типізація**, і завдяки їй успадкування потрібне рідше, ніж у Java чи C#.

Надавайте перевагу **композиції**: бот *має* індекс і модель, тож передайте їх в `__init__`. Успадковуйте, лише коли нащадок справді *є* різновидом батька.
