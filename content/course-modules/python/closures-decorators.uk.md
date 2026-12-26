Функції — звичайні об'єкти: їх можна передавати, повертати й створювати всередині інших функцій. Внутрішня функція пам'ятає змінні довкола себе; це **замикання**.

```python
def make_counter():
    count = 0
    def increment():
        nonlocal count
        count += 1
        return count
    return increment

first, second = make_counter(), make_counter()
print(first(), first(), second())
```

```text
1 2 1
```

`nonlocal` потрібен, бо функція **присвоює** зовнішній змінній; для читання він не потрібен. Замикання тримає змінну, а не копію її значення, і це спричиняє знаменитий сюрприз у циклах:

```python
print([f() for f in [lambda: i for i in range(3)]])
print([f() for f in [lambda i=i: i for i in range(3)]])
```

```text
[2, 2, 2]
[0, 1, 2]
```

## Декоратор

**Декоратор** бере функцію й повертає іншу, зазвичай обгортку, яка щось робить до та після. `@timed` над функцією означає `ask = timed(ask)`:

```python
import functools

def logged(function):
    @functools.wraps(function)
    def wrapper(*args, **kwargs):
        print("->", function.__name__, args, kwargs)
        result = function(*args, **kwargs)
        print("<-", result)
        return result
    return wrapper

@logged
def ask(prompt, *, model="small"):
    """Ask the model."""
    return f"{model} says hi"

ask("Hello", model="large")
print(ask.__name__, ask.__doc__)
```

```text
-> ask ('Hello',) {'model': 'large'}
<- large says hi
ask Ask the model.
```

`*args, **kwargs` передають далі будь-які аргументи, і не забудьте **повернути результат**. `functools.wraps` копіює ім'я та документацію; без нього кожна декорована функція називалася б `wrapper`.

## Декоратор з аргументами

`@retry(times=3)` — це ще один рівень: функція, яка повертає декоратор.

```python
import functools

def tagged(tag):
    def decorator(function):
        @functools.wraps(function)
        def wrapper(*args, **kwargs):
            return f"<{tag}>{function(*args, **kwargs)}</{tag}>"
        return wrapper
    return decorator

@tagged("b")
@tagged("i")
def greet(name):
    return f"Hi, {name}"

print(greet("Ada"))
```

```text
<b><i>Hi, Ada</i></b>
```

Першим застосовується декоратор, найближчий до функції.

Декоратор може й просто **зареєструвати** функцію та повернути її без змін. Так роблять фреймворки: `@app.get("/")` у FastAPI додає функцію до таблиці маршрутів, а бібліотеки для агентів у такий спосіб збирають інструменти:

```python
TOOLS = {}

def tool(function):
    TOOLS[function.__name__] = function
    return function

@tool
def add(a, b):
    """Add two numbers."""
    return a + b

name, arguments = "add", {"a": 2, "b": 3}
print(TOOLS[name](**arguments), TOOLS[name].__doc__)
```

```text
5 Add two numbers.
```

## Готові

```python
import functools

@functools.cache
def embed(text):
    print("computing", text)
    return [len(text), text.count(" ")]

embed("one two")
print(embed("one two"), embed.cache_info().hits)

ask_large = functools.partial(print, "large:", sep=" ")
ask_large("hello")
```

```text
computing one two
[7, 1] 1
large: hello
```

`cache` запам'ятовує результати за аргументами, тож вони мають бути хешовними, а функція не повинна залежати ні від чого іншого. У програмі, що працює довго, беріть `lru_cache(maxsize=1000)`: `cache` ніколи нічого не забуває. `partial` заздалегідь фіксує частину аргументів.
