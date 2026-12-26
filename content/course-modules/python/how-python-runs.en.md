Python reads almost like the plan of a program, and nearly every library for data, machine learning and language models is made for it. The heavy work inside those libraries is done by C, C++ and Rust; Python is the language you steer them with. That's why this path starts here.

## A program is a text file

```python
# hello.py
name = "Ada"
print("Hello,", name)
```

```text
Hello, Ada
```

Run it with `python hello.py`. There is no compile step that you see: the interpreter (**CPython**, the standard one) reads the file, turns it into bytecode, and executes it from top to bottom. A mistake such as a missing bracket stops the program before the first line; a mistake such as an unknown name stops it when that line is reached.

Type `python` without a file and you get the **REPL**, where each line runs at once and shows its value. It's the quickest way to try something.

## Indentation is syntax

Blocks have no braces. A line ends with `:`, and the lines that belong to it are indented by four spaces:

```python
temperature = 0.9

if temperature > 0.7:
    print("Creative answers")
    print("Expect surprises")
print("Done")
```

```text
Creative answers
Expect surprises
Done
```

The last line isn't indented, so it runs in any case. Mixing tabs and spaces is an error; every editor can insert four spaces for Tab.

## Reading an error

```text
Traceback (most recent call last):
  File "main.py", line 5, in <module>
    print(totl)
          ^^^^
NameError: name 'totl' is not defined. Did you mean: 'total'?
```

Read a traceback **from the bottom**: the last line says what happened, the lines above say where. The rest is the chain of calls that led there.

## Style

Python has an official style guide, PEP 8: `snake_case` for variables and functions, `PascalCase` for classes, `UPPER_CASE` for constants. Teams don't argue about the rest: a tool such as Ruff formats the code.

## The practices here

Practices run on real Python 3.14 in your browser, and are graded by what `print()` shows. Three things are missing there: keyboard input, the network and threads. Everything else in this course works as on your computer, and in the module on projects you'll set up Python locally.
