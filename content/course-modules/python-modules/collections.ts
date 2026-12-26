import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const INDEX_CHECKS = py`
documents = {
    1: "Vectors find similar text",
    2: "Keyword search finds exact text",
    3: "Hybrid search joins vectors and keyword search",
}
index = build_index(documents)

print(len(index), sorted(index["search"]), sorted(index["text"]))
for query in ["search", "vectors SEARCH", "keyword search exact", "agents", ""]:
    print(f"{query!r}: {search(index, query)}")
print("agents" in index)
`;

const RANK_CHECKS = py`
votes = [
    ["doc-a", "doc-b", "doc-c"],
    ["doc-b", "doc-d", "doc-a"],
    ["doc-b", "doc-e"],
]
print(fuse(votes))
print(fuse(votes, top=2))
print(fuse([]))
print(common(votes))
print(votes[0])
`;

export const collectionsModule: ModuleDef = {
  slug: "collections",
  title: L("Lists, dictionaries and sets", "Списки, словники та множини"),
  slides: [
    lecture("lists-tuples", L("Lists and tuples", "Списки та кортежі")),
    lecture("dicts-sets", L("Dictionaries and sets", "Словники та множини")),
    pyPractice({
      slug: "inverted-index",
      title: L("Practice: An inverted index", "Практика: Інвертований індекс"),
      starter: py`from collections import defaultdict

def build_index(documents):
    """Map every lower-case word to the set of ids of the documents that contain it."""
    index = defaultdict(set)
    # TODO
    return index

def search(index, query):
    """Return the sorted ids of the documents that contain every word of the query."""
    # TODO: don't add new words to the index
    return []

# ---- Checks: don't change the code below ----${INDEX_CHECKS}`,
      solution: py`from collections import defaultdict

def build_index(documents):
    """Map every lower-case word to the set of ids of the documents that contain it."""
    index = defaultdict(set)
    for doc_id, text in documents.items():
        for word in text.lower().split():
            index[word].add(doc_id)
    return index

def search(index, query):
    """Return the sorted ids of the documents that contain every word of the query."""
    words = query.lower().split()
    if not words:
        return []
    found = index.get(words[0], set())
    for word in words[1:]:
        found = found & index.get(word, set())
    return sorted(found)

# ---- Checks: don't change the code below ----${INDEX_CHECKS}`,
      expectedOutput: "11 [2, 3] [1, 2]\n'search': [2, 3]\n'vectors SEARCH': [3]\n'keyword search exact': [2]\n'agents': []\n'': []\nFalse\n",
    }),
    lecture("comprehensions", L("Comprehensions", "Генератори списків, словників і множин")),
    pyPractice({
      slug: "fuse-rankings",
      title: L("Practice: Merge search results", "Практика: Об'єднайте результати пошуку"),
      starter: py`def fuse(rankings, *, top=3):
    """Merge ranked lists: a document gets 1 / (position + 1) points from every list, positions start at 0."""
    scores = {}
    # TODO: add up the points
    # TODO: sort by score, highest first, then by name; return (name, score rounded to 2 decimals) for the top ones
    return []

def common(rankings):
    """Return the sorted documents that every list contains."""
    # TODO: one line with sets and a comprehension
    return []

# ---- Checks: don't change the code below ----${RANK_CHECKS}`,
      solution: py`def fuse(rankings, *, top=3):
    """Merge ranked lists: a document gets 1 / (position + 1) points from every list, positions start at 0."""
    scores = {}
    for ranking in rankings:
        for position, name in enumerate(ranking):
            scores[name] = scores.get(name, 0) + 1 / (position + 1)
    ordered = sorted(scores.items(), key=lambda item: (-item[1], item[0]))
    return [(name, round(score, 2)) for name, score in ordered[:top]]

def common(rankings):
    """Return the sorted documents that every list contains."""
    return sorted(set.intersection(*[set(ranking) for ranking in rankings]))

# ---- Checks: don't change the code below ----${RANK_CHECKS}`,
      expectedOutput: "[('doc-b', 2.5), ('doc-a', 1.33), ('doc-d', 0.5)]\n[('doc-b', 2.5), ('doc-a', 1.33)]\n[]\n['doc-b']\n['doc-a', 'doc-b', 'doc-c']\n",
    }),
    quiz("collections-quiz", L("Quiz: Lists, dictionaries and sets", "Квіз: Списки, словники та множини"), [
      q(
        "sort-none",
        L("What is `result` after `result = [3, 1, 2].sort()`?", "Чому дорівнює `result` після `result = [3, 1, 2].sort()`?"),
        [L("`[1, 2, 3]`", "`[1, 2, 3]`"), L("`None`", "`None`"), L("`[3, 1, 2]`", "`[3, 1, 2]`"), L("An iterator", "Ітератор")],
        "b",
        L("`list.sort()` sorts in place and returns None. `sorted(...)` returns a new list", "`list.sort()` сортує на місці й повертає None. Новий список повертає `sorted(...)`"),
      ),
      q(
        "shallow",
        L("`a = [[1], [2]]`, `b = a.copy()`, `b[0].append(9)`. What is `a`?", "`a = [[1], [2]]`, `b = a.copy()`, `b[0].append(9)`. Чому дорівнює `a`?"),
        [L("`[[1], [2]]`", "`[[1], [2]]`"), L("`[[1, 9], [2]]`", "`[[1, 9], [2]]`"), L("`[[1], [2], 9]`", "`[[1], [2], 9]`"), L("`[[9], [2]]`", "`[[9], [2]]`")],
        "b",
        L("`copy()` is shallow: the outer list is new, the inner ones are shared. Use `copy.deepcopy` for a full copy", "`copy()` поверхнева: зовнішній список новий, а внутрішні спільні. Для повної копії є `copy.deepcopy`"),
      ),
      q(
        "dict-key",
        L("Which values can be keys of a dictionary?", "Які значення можуть бути ключами словника?"),
        [L("`\"name\"`", "`\"name\"`"), L("`(1, 2)`", "`(1, 2)`"), L("`[1, 2]`", "`[1, 2]`"), L("`{1, 2}`", "`{1, 2}`"), L("`42`", "`42`")],
        ["a", "b", "e"],
        L("A key must be hashable, which for built-in types means immutable: lists, sets and dictionaries can't be keys", "Ключ має бути хешовним, а для вбудованих типів це означає незмінним: списки, множини та словники ключами бути не можуть"),
      ),
      q(
        "missing-key",
        L("`prices = {\"small\": 1}`. What does `prices.get(\"large\")` do?", "`prices = {\"small\": 1}`. Що зробить `prices.get(\"large\")`?"),
        [L("Raises a KeyError", "Кине KeyError"), L("Returns None", "Поверне None"), L("Adds `\"large\"` to the dictionary", "Додасть `\"large\"` до словника"), L("Returns 0", "Поверне 0")],
        "b",
        L("`get` returns None, or its second argument, and changes nothing. `prices[\"large\"]` raises a KeyError", "`get` повертає None або свій другий аргумент і нічого не змінює. `prices[\"large\"]` кидає KeyError"),
      ),
      q(
        "membership",
        L("You check `x in seen` a million times. Which type should `seen` be?", "Ви мільйон разів перевіряєте `x in seen`. Якого типу має бути `seen`?"),
        [L("A list", "Список"), L("A tuple", "Кортеж"), L("A set", "Множина"), L("A string", "Рядок")],
        "c",
        L("A set looks an item up by its hash, in constant time on average. A list or tuple is scanned from the start", "Множина знаходить елемент за хешем, у середньому за сталий час. Список і кортеж переглядаються від початку"),
      ),
      q(
        "comprehension-order",
        L("What does `[x * y for x in [1, 2] for y in [10, 100]]` give?", "Що дає `[x * y for x in [1, 2] for y in [10, 100]]`?"),
        [L("`[10, 20, 100, 200]`", "`[10, 20, 100, 200]`"), L("`[10, 100, 20, 200]`", "`[10, 100, 20, 200]`"), L("`[10, 200]`", "`[10, 200]`"), L("`[[10, 100], [20, 200]]`", "`[[10, 100], [20, 200]]`")],
        "b",
        L("The loops read left to right as if nested: the first `for` is the outer one", "Цикли читаються зліва направо, наче вкладені: перший `for` — зовнішній"),
      ),
    ]),
  ],
};
