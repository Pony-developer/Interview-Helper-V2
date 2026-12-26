import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

export const firstStepsModule: ModuleDef = {
  slug: "first-steps",
  title: L("First steps", "Перші кроки"),
  slides: [
    lecture("how-python-runs", L("Why Python, and how it runs", "Чому Python і як він виконується")),
    lecture("names-and-numbers", L("Names, values and numbers", "Імена, значення та числа")),
    pyPractice({
      slug: "token-cost",
      title: L("Practice: The price of a request", "Практика: Ціна запиту"),
      starter: py`MODEL = "small-model"
INPUT_PRICE = 3.00  # dollars per million input tokens
OUTPUT_PRICE = 15.00  # dollars per million output tokens

input_tokens = 12_450
output_tokens = 830
requests_per_day = 1_500
budget = 20  # dollars

# TODO: the cost of one request and of one day, in dollars
request_cost = 0
daily_cost = 0

# TODO: how many whole requests the budget pays for, and how many dollars are left
requests_in_budget = 0
left = 0

print(f"Model: {MODEL}")
# TODO: print the other four lines of the report
`,
      solution: py`MODEL = "small-model"
INPUT_PRICE = 3.00  # dollars per million input tokens
OUTPUT_PRICE = 15.00  # dollars per million output tokens

input_tokens = 12_450
output_tokens = 830
requests_per_day = 1_500
budget = 20  # dollars

request_cost = (input_tokens * INPUT_PRICE + output_tokens * OUTPUT_PRICE) / 1_000_000
daily_cost = request_cost * requests_per_day

requests_in_budget = int(budget // request_cost)
left = budget - requests_in_budget * request_cost

print(f"Model: {MODEL}")
print(f"Tokens per request: {input_tokens + output_tokens:,}")
print(f"One request: \${request_cost:.4f}")
print(f"One day: \${daily_cost:.2f}")
print(f"Budget of \${budget}: {requests_in_budget} requests, \${left:.2f} left")
`,
      expectedOutput: "Model: small-model\nTokens per request: 13,280\nOne request: $0.0498\nOne day: $74.70\nBudget of $20: 401 requests, $0.03 left\n",
    }),
    lecture("strings", L("Strings and f-strings", "Рядки та f-рядки")),
    pyPractice({
      slug: "clean-title",
      title: L("Practice: Clean up a title", "Практика: Приведіть назву до ладу"),
      starter: py`raw = "  Retrieval-Augmented   Generation: A Practical Guide (2nd Edition)  "

# TODO: no spaces at the ends, exactly one space between words
title = raw

# TODO: lower case, no ":", "(" or ")", and "-" instead of spaces
slug = title

# TODO: the first 24 characters of the title, then "…"
preview = title

print(repr(title))
print(slug)
print(preview)
print("Words:", 0)  # TODO
print("Ends with an edition:", False)  # TODO: does the title end with "Edition)"?
`,
      solution: py`raw = "  Retrieval-Augmented   Generation: A Practical Guide (2nd Edition)  "

title = " ".join(raw.split())
slug = title.lower().replace(":", "").replace("(", "").replace(")", "").replace(" ", "-")
preview = title[:24] + "…"

print(repr(title))
print(slug)
print(preview)
print("Words:", len(title.split()))
print("Ends with an edition:", title.endswith("Edition)"))
`,
      expectedOutput: "'Retrieval-Augmented Generation: A Practical Guide (2nd Edition)'\nretrieval-augmented-generation-a-practical-guide-2nd-edition\nRetrieval-Augmented Gene…\nWords: 7\nEnds with an edition: True\n",
    }),
    quiz("first-steps-quiz", L("Quiz: First steps", "Квіз: Перші кроки"), [
      q(
        "typing",
        L("How does Python treat types?", "Як Python поводиться з типами?"),
        [
          L("Dynamically and strongly", "Динамічно й строго"),
          L("Statically and strongly", "Статично й строго"),
          L("Dynamically and weakly, like JavaScript", "Динамічно й слабко, як JavaScript"),
          L("It has no types", "Типів у ньому немає"),
        ],
        "a",
        L('A name can point to a value of any type (dynamic), but Python won\'t silently mix types: `"1" + 1` is a TypeError (strong)', 'Ім\'я може вказувати на значення будь-якого типу (динамічно), але Python не змішує типи мовчки: `"1" + 1` — це TypeError (строго)'),
      ),
      q(
        "division",
        L("What does `print(7 / 2, 7 // 2, -7 // 2)` show?", "Що виведе `print(7 / 2, 7 // 2, -7 // 2)`?"),
        [L("`3.5 3 -3`", "`3.5 3 -3`"), L("`3.5 3 -4`", "`3.5 3 -4`"), L("`3 3 -4`", "`3 3 -4`"), L("`3.5 3.5 -3.5`", "`3.5 3.5 -3.5`")],
        "b",
        L("`/` always gives a float, and `//` rounds down, towards minus infinity: -3.5 becomes -4", "`/` завжди дає float, а `//` округлює вниз, до мінус нескінченності: -3.5 стає -4"),
      ),
      q(
        "alias",
        L("`a = [1, 2]`, then `b = a`, then `b.append(3)`. What is `a`?", "`a = [1, 2]`, потім `b = a`, потім `b.append(3)`. Чому дорівнює `a`?"),
        [L("`[1, 2]`", "`[1, 2]`"), L("`[3]`", "`[3]`"), L("`[1, 2, 3]`", "`[1, 2, 3]`"), L("An error: `a` is constant", "Помилка: `a` — константа")],
        "c",
        L("Assignment never copies: `a` and `b` are two names for one list", "Присвоєння ніколи не копіює: `a` і `b` — два імені одного списку"),
      ),
      q(
        "is-none",
        L("How do you check that `x` is None?", "Як перевірити, що `x` — це None?"),
        [L("`x is None`", "`x is None`"), L("`x == null`", "`x == null`"), L("`not x`", "`not x`"), L("`x.isNone()`", "`x.isNone()`")],
        "a",
        L("There is one None object, so `is` is exact. `not x` is also true for `0`, `\"\"` and `[]`", "Об'єкт None один, тож `is` точний. `not x` істинне ще й для `0`, `\"\"` та `[]`"),
      ),
      q(
        "strings-immutable",
        L("`s = \"cat\"`. What does `s[0] = \"b\"` do?", "`s = \"cat\"`. Що зробить `s[0] = \"b\"`?"),
        [L("Changes `s` to `\"bat\"`", "Змінить `s` на `\"bat\"`"), L("Returns a new string `\"bat\"`", "Поверне новий рядок `\"bat\"`"), L("Raises a TypeError", "Кине TypeError"), L("Nothing", "Нічого")],
        "c",
        L("Strings are immutable: build a new one, for example `\"b\" + s[1:]`", "Рядки незмінні: створіть новий, наприклад `\"b\" + s[1:]`"),
      ),
      q(
        "fstring-format",
        L("Which expressions give the text `1,234.50`?", "Які вирази дають текст `1,234.50`?"),
        [L("`f\"{1234.5:,.2f}\"`", "`f\"{1234.5:,.2f}\"`"), L("`f\"{1234.5:.2f}\"`", "`f\"{1234.5:.2f}\"`"), L("`format(1234.5, \",.2f\")`", "`format(1234.5, \",.2f\")`"), L("`str(1234.50)`", "`str(1234.50)`")],
        ["a", "c"],
        L("`,` groups thousands and `.2f` keeps two decimals. An f-string and `format()` share this mini-language", "`,` групує тисячі, а `.2f` лишає два знаки після крапки. F-рядок і `format()` мають спільну міні-мову формату"),
      ),
    ]),
  ],
};
