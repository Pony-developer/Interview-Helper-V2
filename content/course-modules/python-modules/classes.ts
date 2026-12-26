import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const CHAT_CHECKS = py`
chat = Conversation(system="Answer briefly.", max_words=12)
chat.add("user", "What is a token?")
chat.add("assistant", "A small piece of text.")
print(len(chat), chat.words)
print(chat.messages[-1])

chat.add("user", "How many tokens are in one word?")
print(len(chat), chat.words, [m.role for m in chat])
print(chat.to_api()[0])
print(chat.to_api()[1])

other = Conversation(system="Hi")
print(len(other), other.messages is chat.messages)

for role, text in [("robot", "Beep"), ("user", "   ")]:
    try:
        chat.add(role, text)
    except ValueError as error:
        print("ValueError:", error)
try:
    chat.messages[0].text = "changed"
except AttributeError as error:
    print(type(error).__name__)
`;

const VECTOR_CHECKS = py`
a, b = Vector(3, 4), Vector([1, 2])
print(a, b, len(a), list(a), a[0])
print(a + b, a * 2, 2 * a)
print(a @ b, abs(a))
print(a == Vector(3, 4), a == b, a == (3, 4))
print(len({a, Vector(3, 4), b}))
print(round(a.cosine(b), 4), a.cosine(a))
try:
    a + Vector(1, 2, 3)
except ValueError as error:
    print("ValueError:", error)
try:
    a + 1
except TypeError:
    print("TypeError")
`;

export const classesModule: ModuleDef = {
  slug: "classes",
  title: L("Classes and dataclasses", "Класи та dataclasses"),
  slides: [
    lecture("classes-basics", L("Classes, attributes and methods", "Класи, атрибути та методи")),
    lecture("dataclasses", L("Dataclasses and enums", "Dataclasses і перелічення")),
    pyPractice({
      slug: "conversation",
      title: L("Practice: A conversation with a memory limit", "Практика: Розмова з обмеженою пам'яттю"),
      starter: py`from dataclasses import dataclass, field

ROLES = ("user", "assistant")

# TODO: an immutable dataclass with role and text, and a property words: the number of words of the text
class Message:
    pass

@dataclass
class Conversation:
    system: str
    max_words: int = 100
    # TODO: messages, a new list for every conversation

    def add(self, role, text):
        """Add a message, then forget the oldest ones while the conversation is too long."""
        # TODO

    # TODO: words (a property), len(chat), iteration, to_api()

# ---- Checks: don't change the code below ----${CHAT_CHECKS}`,
      solution: py`from dataclasses import dataclass, field

ROLES = ("user", "assistant")

@dataclass(frozen=True)
class Message:
    role: str
    text: str

    def __post_init__(self):
        if self.role not in ROLES:
            raise ValueError(f"unknown role: {self.role}")
        if not self.text.strip():
            raise ValueError("empty message")

    @property
    def words(self):
        return len(self.text.split())

@dataclass
class Conversation:
    system: str
    max_words: int = 100
    messages: list = field(default_factory=list)

    def add(self, role, text):
        """Add a message, then forget the oldest ones while the conversation is too long."""
        self.messages.append(Message(role, text))
        while self.words > self.max_words and len(self.messages) > 1:
            self.messages.pop(0)

    @property
    def words(self):
        return sum(message.words for message in self.messages)

    def __len__(self):
        return len(self.messages)

    def __iter__(self):
        return iter(self.messages)

    def to_api(self):
        system = {"role": "system", "content": self.system}
        return [system] + [{"role": m.role, "content": m.text} for m in self.messages]

# ---- Checks: don't change the code below ----${CHAT_CHECKS}`,
      expectedOutput: "2 9\nMessage(role='assistant', text='A small piece of text.')\n2 12 ['assistant', 'user']\n{'role': 'system', 'content': 'Answer briefly.'}\n{'role': 'assistant', 'content': 'A small piece of text.'}\n0 False\nValueError: unknown role: robot\nValueError: empty message\nFrozenInstanceError\n",
    }),
    lecture("special-methods", L("Special methods and inheritance", "Спеціальні методи та успадкування")),
    pyPractice({
      slug: "vector-class",
      title: L("Practice: A vector that behaves like a number", "Практика: Вектор, що поводиться як число"),
      starter: py`import math

class Vector:
    def __init__(self, *values):
        # Vector(3, 4) and Vector([3, 4]) are the same
        if len(values) == 1 and isinstance(values[0], (list, tuple)):
            values = values[0]
        self.values = tuple(values)

    # TODO: __repr__, __len__, __iter__, __getitem__
    # TODO: __eq__ and __hash__
    # TODO: __add__, __mul__, __rmul__, __matmul__ (the dot product), __abs__ (the length)

    def cosine(self, other):
        """The cosine of the angle between two vectors."""
        # TODO
        return 0

# ---- Checks: don't change the code below ----${VECTOR_CHECKS}`,
      solution: py`import math

class Vector:
    def __init__(self, *values):
        # Vector(3, 4) and Vector([3, 4]) are the same
        if len(values) == 1 and isinstance(values[0], (list, tuple)):
            values = values[0]
        self.values = tuple(values)

    def __repr__(self):
        return f"Vector{self.values}"

    def __len__(self):
        return len(self.values)

    def __iter__(self):
        return iter(self.values)

    def __getitem__(self, index):
        return self.values[index]

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return self.values == other.values

    def __hash__(self):
        return hash(self.values)

    def _check(self, other):
        if len(self) != len(other):
            raise ValueError(f"different sizes: {len(self)} and {len(other)}")

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        self._check(other)
        return Vector([x + y for x, y in zip(self, other)])

    def __mul__(self, number):
        return Vector([x * number for x in self])

    __rmul__ = __mul__

    def __matmul__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        self._check(other)
        return sum(x * y for x, y in zip(self, other))

    def __abs__(self):
        return math.sqrt(self @ self)

    def cosine(self, other):
        """The cosine of the angle between two vectors."""
        return self @ other / (abs(self) * abs(other))

# ---- Checks: don't change the code below ----${VECTOR_CHECKS}`,
      expectedOutput: "Vector(3, 4) Vector(1, 2) 2 [3, 4] 3\nVector(4, 6) Vector(6, 8) Vector(6, 8)\n11 5.0\nTrue False False\n2\n0.9839 1.0\nValueError: different sizes: 2 and 3\nTypeError\n",
    }),
    quiz("classes-quiz", L("Quiz: Classes and dataclasses", "Квіз: Класи та dataclasses"), [
      q(
        "class-attribute",
        L("`class Agent: tools = []`. You call `Agent().tools.append(\"search\")`. What does a new `Agent().tools` contain?", "`class Agent: tools = []`. Ви викликали `Agent().tools.append(\"search\")`. Що містить `tools` нового `Agent()`?"),
        [L("`[]`", "`[]`"), L("`[\"search\"]`", "`[\"search\"]`"), L("`None`", "`None`"), L("An AttributeError", "AttributeError")],
        "b",
        L("The list belongs to the class, so all instances share it. Create it in `__init__`: `self.tools = []`", "Список належить класу, тож спільний для всіх екземплярів. Створюйте його в `__init__`: `self.tools = []`"),
      ),
      q(
        "self",
        L("What is `self` in a method?", "Що таке `self` у методі?"),
        [L("The class", "Клас"), L("A keyword of the language", "Ключове слово мови"), L("The object the method was called on", "Об'єкт, на якому викликано метод"), L("The module", "Модуль")],
        "c",
        L("`chat.add(x)` is the same as `Conversation.add(chat, x)`. The name `self` is only a convention, but nobody breaks it", "`chat.add(x)` — те саме, що `Conversation.add(chat, x)`. Ім'я `self` — лише домовленість, але її ніхто не порушує"),
      ),
      q(
        "default-factory",
        L("How do you give a dataclass field an empty list by default?", "Як дати полю dataclass порожній список за замовчуванням?"),
        [L("`items: list = []`", "`items: list = []`"), L("`items: list = field(default_factory=list)`", "`items: list = field(default_factory=list)`"), L("`items: list = None or []`", "`items: list = None or []`"), L("`items = list`", "`items = list`")],
        "b",
        L("The factory runs for every new object. Dataclasses even refuse `= []` with a ValueError, because the list would be shared", "Фабрика викликається для кожного нового об'єкта. А `= []` dataclass навіть відхиляє з ValueError, бо список був би спільним"),
      ),
      q(
        "eq-hash",
        L("A class defines `__eq__` but not `__hash__`. What happens?", "Клас визначає `__eq__`, але не `__hash__`. Що станеться?"),
        [
          L("Its objects can't be put into a set", "Його об'єкти не можна покласти в множину"),
          L("Comparison stops working", "Порівняння перестане працювати"),
          L("Python generates a hash from the fields", "Python згенерує хеш із полів"),
          L("Nothing changes", "Нічого не зміниться"),
        ],
        "a",
        L("Python sets `__hash__` to None, because equal objects must have equal hashes. A frozen dataclass gives you both", "Python встановлює `__hash__` у None, бо рівні об'єкти мусять мати рівні хеші. Обидва методи дає frozen dataclass"),
      ),
      q(
        "property",
        L("What does `@property` do?", "Що робить `@property`?"),
        [
          L("Makes an attribute private", "Робить атрибут приватним"),
          L("Lets you read a method's result like an attribute", "Дає читати результат методу як атрибут"),
          L("Stores the result forever", "Зберігає результат назавжди"),
          L("Shares the value between objects", "Робить значення спільним для об'єктів"),
        ],
        "b",
        L("`chat.words` calls the method each time. To compute once and keep the result, use `functools.cached_property`", "`chat.words` щоразу викликає метод. Щоб обчислити раз і зберегти, є `functools.cached_property`"),
      ),
      q(
        "composition",
        L("A `ChatBot` needs a search index. What's the better design?", "`ChatBot` потребує пошукового індексу. Який варіант кращий?"),
        [
          L("`class ChatBot(SearchIndex)`", "`class ChatBot(SearchIndex)`"),
          L("Pass the index to `ChatBot.__init__`", "Передати індекс у `ChatBot.__init__`"),
          L("Keep the index in a global variable", "Тримати індекс у глобальній змінній"),
          L("Copy the search code into `ChatBot`", "Скопіювати код пошуку в `ChatBot`"),
        ],
        "b",
        L("A bot has an index, it isn't one: that's composition. A test can then pass a small fake index", "Бот має індекс, а не є ним: це композиція. Тоді тест може передати невеликий підставний індекс"),
      ),
    ]),
  ],
};
