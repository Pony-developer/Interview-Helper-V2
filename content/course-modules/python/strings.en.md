A string is an immutable sequence of Unicode characters. Single and double quotes mean the same; triple quotes hold several lines. "Immutable" means every method returns a **new** string and leaves the old one alone.

```python
prompt = "  Summarise this text.  "
prompt.strip()                # the result is lost
print(repr(prompt))
prompt = prompt.strip()       # kept
print(repr(prompt), len(prompt))
```

```text
'  Summarise this text.  '
'Summarise this text.' 20
```

`repr()` shows a value the way you'd type it in code, so spaces and line breaks become visible. It's the first thing to reach for when two texts "look the same".

## Indexes and slices

Positions start at 0, negative ones count from the end. A slice `[start:stop]` includes `start` and excludes `stop`:

```python
model = "tiny-7b-chat"
print(model[0], model[-1])
print(model[:4], model[5:7], model[-4:])
print(model[::-1])
```

```text
t t
tiny 7b chat
tahc-b7-ynit
```

A slice never fails: `"abc"[:100]` is `"abc"`, while `"abc"[100]` raises an `IndexError`.

## Methods you'll use every day

| Method | Example | Result |
| --- | --- | --- |
| `split` | `"a, b".split(", ")` | `["a", "b"]` |
| `split()` | `" a   b ".split()` | `["a", "b"]`, any whitespace |
| `join` | `"-".join(["a", "b"])` | `"a-b"` |
| `replace` | `"aa".replace("a", "b")` | `"bb"` |
| `lower`, `casefold` | `"Straße".casefold()` | `"strasse"`, for comparing |
| `startswith`, `endswith` | `"a.pdf".endswith(".pdf")` | `True` |
| `removeprefix` | `"v1.2".removeprefix("v")` | `"1.2"` |
| `in` | `"cat" in "concatenate"` | `True` |

Note that `join` is a method of the separator. Use it to build a long text from many pieces; adding strings in a loop copies the text again and again.

## f-strings

Put `f` before the quotes and any expression into braces. After a colon comes the format:

```python
name, score, tokens = "rag-v2", 0.87654, 1234567
print(f"{name}: {score:.1%} on {tokens:,} tokens")
print(f"|{name:<10}|{name:>10}|{name:^10}|")
print(f"{score=:.2f}")
print(f"{{literal braces}}")
```

```text
rag-v2: 87.7% on 1,234,567 tokens
|rag-v2    |    rag-v2|  rag-v2  |
score=0.88
{literal braces}
```

`{score=}` prints the name together with the value, which is handy for debugging.

## Text and bytes

Files and networks carry **bytes**. `"Київ".encode("utf-8")` turns text into bytes, and `.decode("utf-8")` turns them back:

```python
data = "Київ".encode("utf-8")
print(len("Київ"), len(data), data[:2])
print(data.decode("utf-8"))
```

```text
4 8 b'\xd0\x9a'
Київ
```

Four characters are eight bytes here. The number of tokens is a third measure, different from both.
