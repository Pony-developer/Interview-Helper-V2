A class describes objects that keep data together with the functions that work on it:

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

`__init__` sets up a new object. `self` is the object itself: `budget.spend(3)` means `Budget.spend(budget, 3)`. A **property** is a method that reads like an attribute; you can start with a plain attribute and turn it into a property later, without changing the code that uses it.

## Nothing is really private

A leading underscore, as in `_spent`, says "internal, don't touch". Python doesn't enforce it; people respect it. There's no need for getters and setters: read and write attributes directly.

## Class and object attributes

An attribute from the class body is **shared**. For a constant that's fine. For a list it's a classic bug:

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

## Methods of the class

`@classmethod` receives the class and is the usual way to write another constructor. `@staticmethod` receives nothing extra; often a plain function in the module is clearer.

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

## Do you need a class?

Write a class when several functions share the same data, or when you need several objects with their own state: a conversation, a client with settings, a cache. A class with only `__init__` and one method is a function in disguise.
