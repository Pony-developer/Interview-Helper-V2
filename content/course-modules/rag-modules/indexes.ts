import type { ModuleDef } from "../types";
import { L, lecture, py, pyPractice, q, quiz } from "./shared";

const DATA = py`
def unit(vectors):
    return vectors / np.linalg.norm(vectors, axis=-1, keepdims=True)

def exact(vectors, query, k):
    """The numbers of the k nearest vectors, found by comparing with all of them."""
    return np.argsort(-(vectors @ query), kind="stable")[:k].tolist()
`;

const IVF_HEAD = py`import numpy as np
${DATA}
def kmeans(vectors, n, seed=0, steps=8):
    """The centers of n groups."""
    rng = np.random.default_rng(seed)
    centers = vectors[rng.choice(len(vectors), n, replace=False)]
    for _ in range(steps):
        group = np.argmax(vectors @ centers.T, axis=1)
        centers = unit(np.array([vectors[group == i].sum(axis=0) if (group == i).any() else centers[i] for i in range(n)]))
    return centers
`;

const IVF_CHECKS = py`
tiny = unit(np.array([[1, 0.1], [1, 0], [0.1, 1], [0, 1], [1, 1.1]]))
index = IVF(np.array([[1.0, 0], [0, 1.0]]))
index.add(tiny)
print([np.asarray(group).tolist() for group in index.lists])
print("one list:", index.search(np.array([1.0, 0]), 3, probes=1), "| both:", index.search(np.array([1.0, 0]), 3, probes=2))
index.add(unit(np.array([[1, 0.05]])))
print("added later:", index.search(np.array([1.0, 0]), 2, probes=1)[0])

rng = np.random.default_rng(1)
centers = unit(rng.normal(size=(150, 32)))
vectors = unit(centers[rng.integers(0, 150, 20_000)] + 0.16 * rng.normal(size=(20_000, 32)))
queries = unit(vectors[rng.integers(0, 20_000, 60)] + 0.1 * rng.normal(size=(60, 32)))
index = IVF(kmeans(vectors[:5000], 100))
index.add(vectors)
print("in all the lists:", sum(map(len, index.lists)))
for probes in (1, 2, 5, 10, 100):
    share, compared = measure(index, vectors, queries, 10, probes)
    print(f"probes {probes:>3}: recall {share:.1%}, compared {compared:.1%} of the vectors")
for target in (0.8, 0.95, 1.0):
    print(f"for a recall of {target}: probes {enough_probes(index, vectors, queries, 10, target)}")

rare = set(range(0, 20_000, 200))   # 100 documents in the needed language
after = np.mean([len([i for i in index.search(q, 10, 5)[0] if i in rare]) for q in queries])
inside = np.mean([len(index.search(q, 10, 5, allowed=rare)[0]) for q in queries])
print(f"10 results are needed. Filter after the search: {after:.1f} left, inside it: {inside:.1f}")
`;

const GRAPH_HEAD = py`import heapq
import numpy as np
${DATA}`;

const GRAPH_CHECKS = py`
line = unit(np.array([[np.cos(a), np.sin(a)] for a in np.linspace(0, 3, 7)]))
graph = Graph(line, [[1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5]])
print("step by step along a chain:", graph.search(line[5], 2, width=2), "| compared:", graph.compared)
trap = Graph(unit(np.array([[1, 0.0], [0.8, 0.6], [0.9, -0.5], [0.3, -1], [0.6, -0.8]])), [[1, 2], [0], [0, 3], [2, 4], [3]])
query = np.array([0.55, -0.83])
print("a graph:", trap.search(query, 1, width=1), trap.search(query, 1, width=3), "| exact:", exact(trap.vectors, query, 1))
hill = Graph(unit(np.array([[1, 0.0, 0], [0.9, 0.5, 0], [0.7, -0.2, 0.9], [0.2, 0.9, 0.2]])), [[1, 2], [0], [0, 3], [2]])
query = unit(np.array([0.3, 1.0, 0.1]))
print("a local peak:", hill.search(query, 1, width=1), hill.search(query, 1, width=3), "| exact:", exact(hill.vectors, query, 1))

rng = np.random.default_rng(2)
vectors = unit(rng.normal(size=(1500, 12)))
queries = unit(rng.normal(size=(50, 12)))
graph = build(vectors, links=8, width=30)
both = [a in graph.links[b] for a in range(1500) for b in graph.links[a]]
print("most links go both ways:", np.mean(both) > 0.7, "| nobody has more than 16:", max(map(len, graph.links)) <= 16)
for width in (10, 30, 100):
    graph.compared = 0
    good = np.mean([len(set(graph.search(q, 10, width)) & set(exact(vectors, q, 10))) / 10 for q in queries])
    print(f"width {width:>3}: recall at least {np.floor(good * 20) * 5:.0f}%, compared at most {np.ceil(graph.compared / 50 / 1500 * 20) * 5:.0f}% of the vectors")
`;

export const indexesModule: ModuleDef = {
  slug: "vector-databases",
  title: L("Vector databases", "Векторні бази даних"),
  slides: [
    lecture("pgvector-and-others", L("Where to keep vectors", "Де зберігати вектори")),
    pyPractice({
      slug: "ivf-index",
      title: L("Practice: An index of lists", "Практика: Індекс зі списків"),
      starter: py`${IVF_HEAD}
class IVF:
    def __init__(self, centers):
        self.centers = centers
        self.lists = [[] for _ in centers]          # the numbers of the vectors in each group
        self.vectors = np.empty((0, centers.shape[1]))

    def add(self, vectors):
        # TODO
        pass

    def search(self, query, k, probes, allowed=None):
        """(the numbers of the k nearest, how many vectors were compared)"""
        # TODO
        return [], 0

def measure(index, vectors, queries, k, probes):
    """(the average recall, the average share of the compared vectors)"""
    # TODO
    return 0.0, 0.0

def enough_probes(index, vectors, queries, k, target):
    """The smallest number of probes with a recall of at least target."""
    # TODO
    return 0

# ---- Checks: don't change the code below ----${IVF_CHECKS}`,
      solution: py`${IVF_HEAD}
class IVF:
    def __init__(self, centers):
        self.centers = centers
        self.lists = [[] for _ in centers]          # the numbers of the vectors in each group
        self.vectors = np.empty((0, centers.shape[1]))

    def add(self, vectors):
        start = len(self.vectors)
        self.vectors = np.vstack([self.vectors, vectors])
        for i, group in enumerate(np.argmax(vectors @ self.centers.T, axis=1)):
            self.lists[group].append(start + i)

    def search(self, query, k, probes, allowed=None):
        """(the numbers of the k nearest, how many vectors were compared)"""
        groups = np.argsort(-(self.centers @ query), kind="stable")[:probes]
        numbers = sorted(i for group in groups for i in self.lists[group] if allowed is None or i in allowed)
        if not numbers:
            return [], 0
        best = np.argsort(-(self.vectors[numbers] @ query), kind="stable")[:k]
        return [numbers[i] for i in best], len(numbers)

def measure(index, vectors, queries, k, probes):
    """(the average recall, the average share of the compared vectors)"""
    recalls, shares = [], []
    for query in queries:
        found, compared = index.search(query, k, probes)
        recalls.append(len(set(found) & set(exact(vectors, query, k))) / k)
        shares.append(compared / len(vectors))
    return float(np.mean(recalls)), float(np.mean(shares))

def enough_probes(index, vectors, queries, k, target):
    """The smallest number of probes with a recall of at least target."""
    low, high = 1, len(index.lists)
    while low < high:
        middle = (low + high) // 2
        if measure(index, vectors, queries, k, middle)[0] >= target:
            high = middle
        else:
            low = middle + 1
    return low

# ---- Checks: don't change the code below ----${IVF_CHECKS}`,
      expectedOutput: "[[0, 1], [2, 3, 4]]\none list: ([1, 0], 2) | both: ([1, 0, 4], 5)\nadded later: [1, 5]\nin all the lists: 20000\nprobes   1: recall 79.3%, compared 1.1% of the vectors\nprobes   2: recall 87.8%, compared 2.1% of the vectors\nprobes   5: recall 94.7%, compared 5.0% of the vectors\nprobes  10: recall 98.0%, compared 10.0% of the vectors\nprobes 100: recall 100.0%, compared 100.0% of the vectors\nfor a recall of 0.8: probes 2\nfor a recall of 0.95: probes 6\nfor a recall of 1.0: probes 37\n10 results are needed. Filter after the search: 0.1 left, inside it: 5.3\n",
    }),
    lecture("approximate-search", L("Approximate search", "Наближений пошук")),
    pyPractice({
      slug: "graph-search",
      title: L("Practice: Search in a graph", "Практика: Пошук у графі"),
      starter: py`${GRAPH_HEAD}
class Graph:
    def __init__(self, vectors, links):
        self.vectors = vectors
        self.links = links      # links[i] are the neighbours of the vector i
        self.compared = 0       # how many times a query was compared with a vector

    def search(self, query, k, width):
        """The k nearest found by walking from the vector 0; width candidates are kept."""
        # TODO
        return []

def build(vectors, links, width):
    """Add the vectors one by one and link each to its nearest."""
    # TODO
    return Graph(vectors, [[0] for _ in vectors])

# ---- Checks: don't change the code below ----${GRAPH_CHECKS}`,
      solution: py`${GRAPH_HEAD}
class Graph:
    def __init__(self, vectors, links):
        self.vectors = vectors
        self.links = links      # links[i] are the neighbours of the vector i
        self.compared = 0       # how many times a query was compared with a vector

    def scores(self, numbers, query):
        self.compared += len(numbers)
        return (self.vectors[numbers] @ query).tolist()

    def search(self, query, k, width):
        """The k nearest found by walking from the vector 0; width candidates are kept."""
        score = self.scores([0], query)[0]
        seen = {0}
        ahead = [(-score, 0)]    # the best is on top
        best = [(score, 0)]      # the worst is on top
        while ahead:
            score, i = heapq.heappop(ahead)
            if -score < best[0][0] and len(best) == width:
                break
            new = [j for j in self.links[i] if j not in seen]
            seen.update(new)
            if not new:
                continue
            for s, j in zip(self.scores(new, query), new):
                if len(best) < width or s > best[0][0]:
                    heapq.heappush(ahead, (-s, j))
                    heapq.heappush(best, (s, j))
                    if len(best) > width:
                        heapq.heappop(best)
        return [i for _, i in sorted(best, key=lambda pair: (-pair[0], pair[1]))[:k]]

def build(vectors, links, width):
    """Add the vectors one by one and link each to its nearest."""
    graph = Graph(vectors, [[]])
    for i in range(1, len(vectors)):
        near = graph.search(vectors[i], links, width)
        graph.links.append(near)
        for j in near:
            graph.links[j].append(i)
            if len(graph.links[j]) > 2 * links:
                scores = vectors[graph.links[j]] @ vectors[j]
                graph.links[j] = [graph.links[j][n] for n in np.argsort(-scores)[:2 * links]]
    return graph

# ---- Checks: don't change the code below ----${GRAPH_CHECKS}`,
      expectedOutput: "step by step along a chain: [5, 4] | compared: 7\na graph: [4] [4] | exact: [4]\na local peak: [1] [3] | exact: [3]\nmost links go both ways: True | nobody has more than 16: True\nwidth  10: recall at least 85%, compared at most 10% of the vectors\nwidth  30: recall at least 95%, compared at most 20% of the vectors\nwidth 100: recall at least 100%, compared at most 40% of the vectors\n",
    }),
    quiz("vector-databases-quiz", L("Quiz: Vector databases", "Квіз: Векторні бази даних"), [
      q(
        "vdb-where",
        L("An app already uses PostgreSQL, and there'll be 300,000 chunks. Where should the vectors go first?", "Застосунок уже працює з PostgreSQL, а фрагментів буде 300 000. Куди спершу покласти вектори?"),
        [
          L("Into a separate vector database on three servers", "В окрему векторну базу на трьох серверах"),
          L("Into JSON files next to the program", "У файли JSON поруч із програмою"),
          L("Into the same PostgreSQL with pgvector", "У той самий PostgreSQL із pgvector"),
          L("Into the memory of the browser", "У пам'ять браузера"),
        ],
        "c",
        L("One database, common transactions, rights and backups. A separate one is justified when measurements show that this isn't enough.", "Одна база, спільні транзакції, права й резервні копії. Окрема виправдана, коли вимірювання покажуть, що цього не досить."),
      ),
      q(
        "vdb-recall",
        L("What does “recall 95%” mean for an approximate index?", "Що означає «recall 95%» для наближеного індексу?"),
        [
          L("Of the truly nearest vectors, 95% get into the results", "Із справді найближчих векторів 95% потрапляють у результати"),
          L("95% of the answers to the users are right", "95% відповідей користувачам правильні"),
          L("95% of the requests are answered faster than the limit that was set", "95% запитів виконуються швидше за встановлений для пошуку ліміт часу"),
          L("The index holds 95% of all the documents", "Індекс містить 95% усіх документів"),
        ],
        "a",
        L("It's a comparison with exact search. It says nothing about whether the nearest are useful: that's measured separately, with real questions.", "Це порівняння з точним пошуком. Воно не каже, чи корисні найближчі: це вимірюють окремо, на справжніх питаннях."),
      ),
      q(
        "vdb-filter-few",
        L("After adding a filter by department to a search with HNSW, two results come instead of ten. Why?", "Після додавання фільтра за відділом до пошуку з HNSW приходить два результати замість десяти. Чому?"),
        [
          L("The index was built with too few dimensions", "Індекс побудовано із замалою кількістю вимірів"),
          L("The department has only two documents in all", "У відділу загалом лише два документи"),
          L("The cosine can't be combined with a filter, only the Euclidean distance can", "Косинус не можна поєднувати з фільтром, на відміну від евклідової відстані"),
          L("The index gave its candidates, and the filter discarded most of them", "Індекс дав своїх кандидатів, а фільтр відкинув більшість"),
        ],
        "d",
        L("Turn on iterative scans, raise ef_search, or make a partial index or a partition for the department. With a rare value, exact search among the filtered is even simpler.", "Увімкніть ітеративне сканування, збільште ef_search або зробіть частковий індекс чи секцію для відділу. Для рідкісного значення ще простіший точний пошук серед відфільтрованого."),
      ),
      q(
        "vdb-ef",
        L("What happens if you raise hnsw.ef_search from 40 to 200?", "Що станеться, якщо підняти hnsw.ef_search із 40 до 200?"),
        [
          L("The index will have to be built anew", "Індекс доведеться будувати заново"),
          L("The search will be more exact but slower", "Пошук стане точнішим, але повільнішим"),
          L("The vectors will take five times more memory", "Вектори займатимуть уп'ятеро більше пам'яті"),
          L("The search will return 200 results instead of 40", "Пошук поверне 200 результатів замість 40"),
        ],
        "b",
        L("It's the number of candidates kept while walking through the graph. It's changed for a request, while m and ef_construction are set when building.", "Це кількість кандидатів, яких тримають під час обходу графа. Її змінюють для запиту, а m та ef_construction задають під час побудови."),
      ),
      q(
        "vdb-quantization",
        L("Vectors were turned into bits: 1 if the number is positive. How do you keep the quality of the search?", "Вектори перетворили на біти: 1, якщо число додатне. Як зберегти якість пошуку?"),
        [
          L("Restore the original numbers from the bits before each search", "Відновлювати початкові числа з бітів перед кожним пошуком"),
          L("Compare the bits by the cosine instead of the number of different ones", "Порівнювати біти косинусом, а не кількістю різних"),
          L("Take more candidates by bits and reorder them by the full vectors", "Взяти за бітами більше кандидатів і впорядкувати їх за повними векторами"),
          L("Reduce the number of dimensions at the same time", "Одночасно зменшити кількість вимірів"),
        ],
        "c",
        L("The rough stage is cheap and has to not lose the needed, and the exact one works with a hundred candidates. The same idea will come back in reranking.", "Груба стадія дешева й має не загубити потрібного, а точна працює із сотнею кандидатів. Та сама ідея повернеться в переранжуванні."),
      ),
      q(
        "vdb-dimensions",
        L("Which of these reduce the memory for an index? Choose all that apply.", "Що з цього зменшує пам'ять для індексу? Виберіть усі правильні варіанти."),
        [
          L("Raising the number of links m", "Збільшення кількості зв'язків m"),
          L("Shortened vectors from a model that supports it", "Скорочені вектори від моделі, яка це підтримує"),
          L("Half-precision numbers instead of ordinary ones", "Числа половинної точності замість звичайних"),
          L("A larger ef_search in requests", "Більший ef_search у запитах"),
        ],
        ["b", "c"],
        L("halfvec takes half as much, and 512 dimensions instead of 1024 half as much again. More links need more memory, and ef_search changes only the speed.", "halfvec займає вдвічі менше, а 512 вимірів замість 1024 — ще вдвічі менше. Більше зв'язків потребують більше пам'яті, а ef_search змінює лише швидкість."),
      ),
    ]),
  ],
};
