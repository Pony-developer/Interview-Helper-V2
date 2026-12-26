Клас описує об'єкти, які тримають дані разом із функціями, що з ними працюють:

```python
class Budget:
    currency = "$"                      # shared by all objects

    def __init__(self, limit):
        self.limit = limit              # belongs to this object
        self._spent = 0

    def spend(self, amount):
        if self._spent + amount > self.limit:
            raise ValueError("over the budget")
        self._spent += amount

    @property
    def left(self):
        return self.limit - self._spent

budget = Budget(10)
budget.spend(3)
print(budget.left, budget.currency)
```

```text
7 $
```

`__init__` налаштовує новий об'єкт. `self` — це сам об'єкт: `budget.spend(3)` означає `Budget.spend(budget, 3)`. **Властивість** (property) — це метод, який читається як атрибут; можна почати зі звичайного атрибута, а згодом перетворити його на властивість, не змінюючи коду, який ним користується.

## Нічого справді приватного

Підкреслення на початку, як у `_spent`, каже «внутрішнє, не чіпати». Python цього не примушує, але люди поважають. Гетери й сетери не потрібні: читайте й записуйте атрибути напряму.

## Атрибути класу та об'єкта

Атрибут із тіла класу **спільний**. Для константи це добре, а для списку — класичний баг:

```python
class Agent:
    tools = []                # one list for all agents!

first, second = Agent(), Agent()
first.tools.append("search")
print(second.tools)

class Agent:
    def __init__(self):
        self.tools = []       # each agent has its own

first, second = Agent(), Agent()
first.tools.append("search")
print(second.tools)
```

```text
['search']
[]
```

## Методи класу

`@classmethod` отримує клас, і зазвичай так пишуть ще один конструктор. `@staticmethod` не отримує нічого додаткового; часто зрозуміліша звичайна функція в модулі.

```python
class Prompt:
    def __init__(self, name, text):
        self.name, self.text = name, text

    @classmethod
    def parse(cls, source):
        name, text = source.split(":", 1)
        return cls(name.strip(), text.strip())

prompt = Prompt.parse("greet: Say hello to {user}")
print(prompt.name, "|", prompt.text.format(user="Ada"))
print(isinstance(prompt, Prompt), hasattr(prompt, "version"), getattr(prompt, "version", 1))
```

```text
greet | Say hello to Ada
True False 1
```

## Чи потрібен вам клас?

Пишіть клас, коли кілька функцій ділять ті самі дані або коли потрібно кілька об'єктів із власним станом: розмова, клієнт із налаштуваннями, кеш. Клас, у якому є лише `__init__` та один метод, — це перевдягнена функція.
