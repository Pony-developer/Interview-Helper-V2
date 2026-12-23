import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

const SHOW = `static string Show(List<List<int>> lists)
{
    return string.Join(" ", lists.Select(l => "[" + string.Join(",", l) + "]"));
}`;

// ---------- Subsets, permutations, combination sum ----------

const generate = (subsets: string, permutations: string, combo: string) =>
  program({
    members: `${SHOW}

// All subsets, in the order of the "take or skip each element, skip first" search
static List<List<int>> Subsets(int[] items)
{
    var result = new List<List<int>>();
    BuildSubsets(items, 0, new List<int>(), result);
    return result;
}

static void BuildSubsets(int[] items, int index, List<int> current, List<List<int>> result)
{
${subsets}
}

// All orderings of distinct items, in lexicographic order of positions
static List<List<int>> Permutations(int[] items)
{
    var result = new List<List<int>>();
    BuildPermutations(items, new bool[items.Length], new List<int>(), result);
    return result;
}

static void BuildPermutations(int[] items, bool[] used, List<int> current, List<List<int>> result)
{
${permutations}
}

// Combinations of the (distinct, sorted) candidates that add up to target; each candidate may be used many times
static List<List<int>> CombinationSum(int[] candidates, int target)
{
    var result = new List<List<int>>();
    BuildCombinations(candidates, 0, target, new List<int>(), result);
    return result;
}

static void BuildCombinations(int[] candidates, int start, int remaining, List<int> current, List<List<int>> result)
{
${combo}
}`,
    main: `Console.WriteLine(Show(Subsets(new[] { 1, 2, 3 })));
Console.WriteLine(Subsets(new int[0]).Count + " " + Subsets(new[] { 1, 2, 3, 4, 5, 6, 7, 8, 9, 10 }).Count);
Console.WriteLine(Show(Permutations(new[] { 1, 2, 3 })));
Console.WriteLine(Permutations(new[] { 1, 2, 3, 4, 5, 6, 7 }).Count);
Console.WriteLine(Show(CombinationSum(new[] { 2, 3, 6, 7 }, 7)));
Console.WriteLine(Show(CombinationSum(new[] { 2, 3, 5 }, 8)));
Console.WriteLine(CombinationSum(new[] { 2, 4 }, 7).Count);`,
  });

// ---------- N-Queens and parentheses ----------

const queens = (place: string, parens: string) =>
  program({
    members: `// The number of ways to place n queens on an n x n board so that no two attack each other
static int CountQueens(int n)
{
    return Place(0, n, new bool[n], new bool[2 * n], new bool[2 * n]);
}

// cols[c]: column c is taken; diag1[r + c] and diag2[r - c + n]: the two diagonals through (r, c) are taken
static int Place(int row, int n, bool[] cols, bool[] diag1, bool[] diag2)
{
${place}
}

// All strings of n pairs of correctly matched parentheses, in lexicographic order ("(" before ")")
static List<string> Parentheses(int n)
{
    var result = new List<string>();
    BuildParentheses(n, 0, 0, new StringBuilder(), result);
    return result;
}

static void BuildParentheses(int n, int open, int close, StringBuilder current, List<string> result)
{
${parens}
}`,
    main: `for (int n = 1; n <= 10; n++) Console.Write(CountQueens(n) + " ");
Console.WriteLine();
Console.WriteLine(string.Join(" ", Parentheses(3)));
Console.WriteLine(string.Join(" ", Parentheses(1)));
Console.WriteLine(Parentheses(10).Count);`,
  });

// ---------- Word search ----------

const wordSearch = (exists: string, dfs: string) =>
  program({
    members: `// Can the word be spelled by moving up, down, left or right, using every cell at most once?
static bool Exists(char[][] grid, string word)
{
${exists}
}

static bool Dfs(char[][] grid, string word, int index, int r, int c)
{
${dfs}
}`,
    main: `var grid = new[]
{
    "ABCE".ToCharArray(),
    "SFCS".ToCharArray(),
    "ADEE".ToCharArray(),
};
foreach (var w in new[] { "ABCCED", "SEE", "ABCB", "ESCFDA", "Z", "ABCESEEEFS" })
    Console.WriteLine(w + " " + Exists(grid, w));
Console.WriteLine(new string(grid[0]) + new string(grid[1]) + new string(grid[2]));

var many = new char[4][];
for (int i = 0; i < 4; i++) many[i] = "AAAA".ToCharArray();
Console.WriteLine(Exists(many, "AAAAAAAAAB") + " " + Exists(many, "AAAAAAAAAAAAAAAA"));`,
  });

export const backtrackingModule: ModuleDef = {
  slug: "backtracking",
  title: L("Backtracking", "Перебір із поверненням"),
  slides: [
    lecture("backtracking", L("Choose, explore, un-choose", "Обрати, дослідити, скасувати")),
    lecture("backtracking-problems", L("Classic backtracking problems and pruning", "Класичні задачі перебору та відсікання")),
    quiz("backtracking-quiz", L("Quiz: Backtracking", "Квіз «Перебір із поверненням»"), [
      q(
        "counts",
        L("How many subsets and how many permutations does a set of n distinct elements have?", "Скільки підмножин і скільки перестановок має множина з n різних елементів?"),
        [L("n² subsets and n² permutations", "n² підмножин і n² перестановок"), L("2ⁿ subsets and n! permutations", "2ⁿ підмножин і n! перестановок"), L("n! subsets and 2ⁿ permutations", "n! підмножин і 2ⁿ перестановок"), L("n subsets and n permutations", "n підмножин і n перестановок")],
        "b",
      ),
      q(
        "undo",
        L(
          "In the template `current.Add(x); Explore(...); current.RemoveAt(current.Count - 1);`, why is the last line needed?",
          "Навіщо в шаблоні `current.Add(x); Explore(...); current.RemoveAt(current.Count - 1);` останній рядок?",
        ),
        [
          L("To free memory", "Щоб звільнити пам'ять"),
          L("To undo the choice", "Щоб скасувати вибір"),
          L("It's optional", "Він необов'язковий"),
          L("To sort the result", "Щоб відсортувати результат"),
        ],
        "b",
        L(
            "To undo the choice, so the next branch starts from the same state; all branches share one `current` list",
            "Щоб скасувати вибір і наступна гілка починалася з того самого стану; усі гілки поділяють один список `current`",
          ),
      ),
      q(
        "copy",
        L("When you record a complete answer, why add `new List<int>(current)` and not `current`?", "Коли записуєте готову відповідь, чому додають `new List<int>(current)`, а не `current`?"),
        [
          L("`current` keeps changing as the search continues", "`current` змінюється й далі під час пошуку"),
          L("`List<int>` can't be stored in another list", "`List<int>` не можна зберегти в іншому списку"),
          L("A copy is faster", "Копія швидша"),
          L("There's no difference", "Різниці немає"),
        ],
        "a",
        L(
            "`current` keeps changing as the search continues; without a copy every stored answer is the same list, empty at the end",
            "`current` змінюється й далі під час пошуку; без копії кожна збережена відповідь — той самий список, порожній наприкінці",
          ),
      ),
      q(
        "pruning",
        L("What is pruning in backtracking?", "Що таке відсікання в переборі з поверненням?"),
        [
          L("Deleting the result list", "Видалення списку результатів"),
          L("Stopping a branch that can't succeed", "Зупинка гілки, що не може дати відповіді"),
          L("Sorting the input", "Сортування входу"),
          L("Using a hash set instead of a list", "Хеш-множина замість списку"),
        ],
        "b",
        L(
            "Stopping a branch as soon as it can't lead to a valid answer (the sum is already too big, the queen is attacked), so whole subtrees are never explored",
            "Зупинка гілки, щойно стало ясно, що вона не приведе до коректної відповіді (сума вже завелика, ферзя атакують), тож цілі піддерева не досліджуються",
          ),
      ),
      q(
        "duplicates",
        L(
          "The input has duplicates, `[1, 2, 2]`, and you need unique subsets. What's the usual trick?",
          "У вході є дублікати, `[1, 2, 2]`, а потрібні унікальні підмножини. Який звичайний трюк?",
        ),
        [
          L("Sort, then skip equal neighbours at one level", "Відсортувати й пропускати рівних сусідів на рівні"),
          L("Generate everything and hope there are no duplicates", "Згенерувати все й сподіватися, що дублікатів немає"),
          L("Use `Distinct()` on the input, which changes the answer", "Застосувати `Distinct()` до входу, що змінює відповідь"),
          L("It's impossible", "Це неможливо"),
        ],
        "a",
        L(
            "Sort the input, and at each level skip an element equal to the previous one at the same level (`i > start && a[i] == a[i - 1]`)",
            "Відсортувати вхід і на кожному рівні пропускати елемент, рівний попередньому на тому самому рівні (`i > start && a[i] == a[i - 1]`)",
          ),
      ),
      q(
        "queens-diag",
        L("In N-Queens, how do you check in O(1) whether a diagonal through (r, c) is taken?", "Як у задачі про ферзів за O(1) перевірити, чи зайнята діагональ через (r, c)?"),
        [
          L("Scan the whole board", "Переглянути всю дошку"),
          L("Its cells share `r + c` or `r − c`", "Її клітинки мають спільне `r + c` або `r − c`"),
          L("Use a `Dictionary<(int, int), bool>` of all cells", "Використати `Dictionary<(int, int), bool>` усіх клітинок"),
          L("Diagonals don't matter for queens", "Для ферзів діагоналі неважливі"),
        ],
        "b",
        L(
            "All cells of one diagonal share `r + c`, all cells of the other share `r − c`; keep a boolean array for each",
            "Усі клітинки однієї діагоналі мають однакове `r + c`, другої — однакове `r − c`; тримайте булевий масив для кожної",
          ),
      ),
    ]),
    csPractice({
      slug: "subsets-permutations",
      title: L("Practice: Subsets, permutations, combination sum", "Практика: Підмножини, перестановки, сума комбінацій"),
      starter: generate(NOT_DONE, NOT_DONE, NOT_DONE),
      solution: generate(
        `    if (index == items.Length) { result.Add(new List<int>(current)); return; }
    BuildSubsets(items, index + 1, current, result);       // skip items[index]
    current.Add(items[index]);                              // take it
    BuildSubsets(items, index + 1, current, result);
    current.RemoveAt(current.Count - 1);                    // undo`,
        `    if (current.Count == items.Length) { result.Add(new List<int>(current)); return; }
    for (int i = 0; i < items.Length; i++)
    {
        if (used[i]) continue;
        used[i] = true;
        current.Add(items[i]);
        BuildPermutations(items, used, current, result);
        current.RemoveAt(current.Count - 1);
        used[i] = false;
    }`,
        `    if (remaining == 0) { result.Add(new List<int>(current)); return; }
    for (int i = start; i < candidates.Length; i++)
    {
        if (candidates[i] > remaining) break;              // sorted: every next one is too big as well
        current.Add(candidates[i]);
        BuildCombinations(candidates, i, remaining - candidates[i], current, result);   // i, not i + 1: reuse allowed
        current.RemoveAt(current.Count - 1);
    }`,
      ),
      expectedOutput: "[] [3] [2] [2,3] [1] [1,3] [1,2] [1,2,3]\n1 1024\n[1,2,3] [1,3,2] [2,1,3] [2,3,1] [3,1,2] [3,2,1]\n5040\n[2,2,3] [7]\n[2,2,2,2] [2,3,3] [3,5]\n0\n",
    }),
    csPractice({
      slug: "queens-parentheses",
      title: L("Practice: N-Queens and parentheses", "Практика: N ферзів і дужки"),
      starter: queens(NOT_DONE, NOT_DONE),
      solution: queens(
        `    if (row == n) return 1;
    int count = 0;
    for (int c = 0; c < n; c++)
    {
        if (cols[c] || diag1[row + c] || diag2[row - c + n]) continue;
        cols[c] = diag1[row + c] = diag2[row - c + n] = true;
        count += Place(row + 1, n, cols, diag1, diag2);
        cols[c] = diag1[row + c] = diag2[row - c + n] = false;
    }
    return count;`,
        `    if (current.Length == 2 * n) { result.Add(current.ToString()); return; }
    if (open < n)
    {
        current.Append('(');
        BuildParentheses(n, open + 1, close, current, result);
        current.Length--;
    }
    if (close < open)
    {
        current.Append(')');
        BuildParentheses(n, open, close + 1, current, result);
        current.Length--;
    }`,
      ),
      expectedOutput: "1 0 0 2 10 4 40 92 352 724\n((())) (()()) (())() ()(()) ()()()\n()\n16796\n",
    }),
    csPractice({
      slug: "word-search",
      title: L("Practice: Word search", "Практика: Пошук слова"),
      starter: wordSearch(NOT_DONE, NOT_DONE),
      solution: wordSearch(
        `    for (int r = 0; r < grid.Length; r++)
        for (int c = 0; c < grid[r].Length; c++)
            if (Dfs(grid, word, 0, r, c)) return true;
    return false;`,
        `    if (index == word.Length) return true;
    if (r < 0 || r >= grid.Length || c < 0 || c >= grid[r].Length || grid[r][c] != word[index]) return false;
    char saved = grid[r][c];
    grid[r][c] = '#';                      // mark as used on this path
    bool found = Dfs(grid, word, index + 1, r + 1, c) || Dfs(grid, word, index + 1, r - 1, c)
              || Dfs(grid, word, index + 1, r, c + 1) || Dfs(grid, word, index + 1, r, c - 1);
    grid[r][c] = saved;                    // undo
    return found;`,
      ),
      expectedOutput: "ABCCED True\nSEE True\nABCB False\nESCFDA True\nZ False\nABCESEEEFS False\nABCESFCSADEE\nFalse True\n",
    }),
  ],
};
