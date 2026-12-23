import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- KMP ----------

const kmp = (prefix: string, search: string) =>
  program({
    members: `// lps[i] = the length of the longest proper prefix of pattern[0..i] that is also a suffix of it
static int[] PrefixFunction(string pattern)
{
${prefix}
}

// Every index where pattern occurs in text (overlapping occurrences included), in O(n + m)
static List<int> FindAll(string text, string pattern)
{
${search}
}`,
    main: `Console.WriteLine(string.Join(" ", PrefixFunction("ababcabab")));
Console.WriteLine(string.Join(" ", PrefixFunction("aaaa")) + " | " + string.Join(" ", PrefixFunction("abcd")));
Console.WriteLine(string.Join(" ", FindAll("abababcabababcab", "ababcab")));
Console.WriteLine(string.Join(" ", FindAll("aaaaa", "aa")));
Console.WriteLine("[" + string.Join(" ", FindAll("hello", "xyz")) + "] [" + string.Join(" ", FindAll("ab", "abc")) + "]");

// a text of a million 'a' with one 'b' at the end: the naive search does a million * a thousand comparisons
var text = new string('a', 1000000) + "b";
var pattern = new string('a', 999) + "b";
Console.WriteLine(string.Join(" ", FindAll(text, pattern)));`,
  });

// ---------- Rolling hash ----------

const rolling = (rabinKarp: string, repeated: string) =>
  program({
    members: `const long Mod = 1000000007, Base = 131;

// Rabin-Karp: the first index of pattern in text, or -1. Compare hashes, then confirm with the characters.
static int RabinKarp(string text, string pattern)
{
${rabinKarp}
}

// All substrings of length k that occur more than once, in order of their first occurrence
static List<string> Repeated(string s, int k)
{
${repeated}
}`,
    main: `Console.WriteLine(RabinKarp("the quick brown fox", "brown") + " " + RabinKarp("aaaaab", "aab") + " " + RabinKarp("abc", "d") + " " + RabinKarp("abc", ""));
Console.WriteLine(string.Join(",", Repeated("AAAAACCCCCAAAAACCCCCCAAAAAGGGTTT", 10)));
Console.WriteLine(string.Join(",", Repeated("AAAAAAAAAAAAA", 10)));
Console.WriteLine(Repeated("ACGT", 10).Count);

var sb = new StringBuilder();
for (int i = 0; i < 200000; i++) sb.Append("ACGT"[(int)((long)i * i % 7 % 4)]);
var dna = sb.ToString();
Console.WriteLine(Repeated(dna, 12).Count + " " + RabinKarp(dna, dna.Substring(150000, 50)));`,
  });

// ---------- String processing classics ----------

const processing = (compress: string, minWindow: string, valid: string) =>
  program({
    members: `// Run-length encoding: "aaabccdddd" -> "a3bc2d4" (a count only when it's more than 1)
static string Compress(string s)
{
${compress}
}

// The shortest substring of s that contains every character of t (with multiplicity), or ""
static string MinWindow(string s, string t)
{
${minWindow}
}

// Is the string a valid IPv4 address: four numbers 0..255 separated by dots, no leading zeros?
static bool IsIPv4(string s)
{
${valid}
}`,
    main: `foreach (var s in new[] { "aaabccdddd", "abc", "", "zzzzzzzzzzzz" }) Console.Write("[" + Compress(s) + "] ");
Console.WriteLine();
Console.WriteLine(MinWindow("ADOBECODEBANC", "ABC") + " [" + MinWindow("a", "aa") + "] " + MinWindow("aa", "aa") + " " + MinWindow("this is a test string", "tist"));
foreach (var ip in new[] { "192.168.1.1", "255.255.255.255", "256.1.1.1", "01.2.3.4", "1.2.3", "1.2.3.4.", "1..3.4", "0.0.0.0", "a.b.c.d", "1.2.3.-4" })
    Console.Write(IsIPv4(ip) + " ");
Console.WriteLine();`,
  });

export const stringAlgorithmsModule: ModuleDef = {
  slug: "string-algorithms",
  title: L("String algorithms", "Алгоритми на рядках"),
  slides: [
    lecture("string-searching", L("Searching text: naive, KMP, Rabin–Karp", "Пошук у тексті: наївний, KMP, Рабін–Карп")),
    lecture("string-techniques", L("String techniques for interviews", "Прийоми роботи з рядками для співбесід")),
    quiz("string-algorithms-quiz", L("Quiz: String algorithms", "Квіз «Алгоритми на рядках»"), [
      q(
        "naive",
        L("What is the worst case of the naive substring search for a pattern of length m in a text of length n?", "Який найгірший випадок наївного пошуку підрядка довжини m у тексті довжини n?"),
        [L("O(n + m)", "O(n + m)"), L("O(n · m)", "O(n · m)"), L("O(log n)", "O(log n)"), L("O(n²) regardless of m", "O(n²) незалежно від m")],
        "b",
        L("O(n · m): e.g. text \"aaaa…a\" and pattern \"aa…ab\"", "O(n · m): наприклад, текст «aaaa…a» і шаблон «aa…ab»"),
      ),
      q(
        "kmp-idea",
        L("What lets KMP avoid re-checking characters of the text?", "Що дає KMP змогу не перевіряти символи тексту повторно?"),
        [
          L("The prefix function", "Префікс-функція"),
          L("Hashing every substring", "Хешування кожного підрядка"),
          L("Sorting the text", "Сортування тексту"),
          L("Searching from both ends", "Пошук з обох кінців"),
        ],
        "a",
        L(
            "The prefix function: after a mismatch, it knows how long a prefix of the pattern is already matched (the longest border), so the text pointer never moves back",
            "Префікс-функція: після розбіжності вона знає, яка довжина префікса шаблону вже збіглася (найдовша грань), тож вказівник на текст ніколи не повертається назад",
          ),
      ),
      q(
        "rabin",
        L("Why must Rabin–Karp compare the characters after the hashes match?", "Чому Рабін–Карп мусить порівняти символи після збігу хешів?"),
        [
          L("It doesn't need to", "Не мусить"),
          L("Different strings can have the same hash", "Різні рядки можуть мати однаковий хеш"),
          L("To compute the next hash", "Щоб обчислити наступний хеш"),
          L("Because hashes are always different", "Бо хеші завжди різні"),
        ],
        "b",
        L("Different strings can have the same hash (a collision); the check makes the answer exact", "Різні рядки можуть мати однаковий хеш (колізія); перевірка робить відповідь точною"),
      ),
      q(
        "rolling",
        L("How does a rolling hash move the window one character to the right in O(1)?", "Як ковзний хеш зсуває вікно на один символ праворуч за O(1)?"),
        [
          L("Subtract the old character, multiply, add the new one", "Відняти старий символ, помножити, додати новий"),
          L("Recompute the hash of the whole window", "Перерахувати хеш усього вікна"),
          L("XOR the two characters", "Виконати XOR двох символів"),
          L("Use `string.GetHashCode()` on the substring", "Викликати `string.GetHashCode()` для підрядка"),
        ],
        "a",
        L(
            "Subtract the leaving character times base^(m−1), multiply by the base, add the new character, all modulo a prime",
            "Відняти символ, що виходить, помножений на base^(m−1), помножити на основу, додати новий символ — усе за модулем простого числа",
          ),
      ),
      q(
        "dotnet-search",
        L("`text.IndexOf(\"abc\")` vs `text.IndexOf(\"abc\", StringComparison.Ordinal)`: what's the difference?", "`text.IndexOf(\"abc\")` і `text.IndexOf(\"abc\", StringComparison.Ordinal)`: яка різниця?"),
        [
          L("None", "Жодної"),
          L("The first depends on the culture", "Перший залежить від культури"),
          L("Ordinal ignores case", "Ordinal ігнорує регістр"),
          L("The first throws an exception", "Перший кидає виняток"),
        ],
        "b",
        L(
            "Without a comparison, string search is culture-sensitive (slower, results can vary by culture); Ordinal compares the char codes exactly and is what you want for technical text",
            "Без порівняння пошук рядка залежить від культури (повільніше, результати можуть різнитися); Ordinal порівнює коди символів точно — саме те, що потрібно для технічного тексту",
          ),
      ),
      q(
        "anagram-window",
        L("\"Find all anagrams of p in s\": what's the efficient approach?", "«Знайти всі анаграми p у s»: який ефективний підхід?"),
        [
          L("Generate all permutations of p and search for each", "Згенерувати всі перестановки p і шукати кожну"),
          L("A fixed window with letter counts", "Вікно сталої довжини з лічильниками літер"),
          L("Sort every substring", "Сортувати кожен підрядок"),
          L("KMP with p", "KMP з p"),
        ],
        "b",
        L(
            "A fixed sliding window of length |p| with an `int[26]` of letter counts, updated in O(1) per step and compared with p's counts",
            "Фіксоване ковзне вікно довжини |p| з `int[26]` лічильників літер, що оновлюється за O(1) на крок і порівнюється з лічильниками p",
          ),
      ),
    ]),
    csPractice({
      slug: "kmp-practice",
      title: L("Practice: Knuth–Morris–Pratt", "Практика: Кнут–Морріс–Пратт"),
      starter: kmp(
        NOT_DONE,
        `    var result = new List<int>();
    for (int i = 0; i + pattern.Length <= text.Length; i++)
    {
        int j = 0;
        while (j < pattern.Length && text[i + j] == pattern[j]) j++;
        if (j == pattern.Length) result.Add(i);
    }
    return result;   // O(n * m) in the worst case`,
      ),
      solution: kmp(
        `    var lps = new int[pattern.Length];
    for (int i = 1, len = 0; i < pattern.Length; )
    {
        if (pattern[i] == pattern[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];       // fall back to a shorter border
        else lps[i++] = 0;
    }
    return lps;`,
        `    var result = new List<int>();
    if (pattern.Length == 0 || pattern.Length > text.Length) return result;
    var lps = PrefixFunction(pattern);
    for (int i = 0, j = 0; i < text.Length; )
    {
        if (text[i] == pattern[j])
        {
            i++; j++;
            if (j == pattern.Length)
            {
                result.Add(i - j);
                j = lps[j - 1];                     // keep going: occurrences may overlap
            }
        }
        else if (j > 0) j = lps[j - 1];             // the text pointer never moves back
        else i++;
    }
    return result;`,
      ),
      expectedOutput: "0 0 1 2 0 1 2 3 4\n0 1 2 3 | 0 0 0 0\n2 9\n0 1 2 3\n[] []\n999001\n",
    }),
    csPractice({
      slug: "rolling-hash-practice",
      title: L("Practice: Rolling hashes", "Практика: Ковзні хеші"),
      starter: rolling(`    return text.IndexOf(pattern, StringComparison.Ordinal);`, NOT_DONE),
      solution: rolling(
        `    int n = text.Length, m = pattern.Length;
    if (m == 0) return 0;
    if (m > n) return -1;
    long target = 0, window = 0, power = 1;          // power = Base^(m-1)
    for (int i = 0; i < m; i++)
    {
        target = (target * Base + pattern[i]) % Mod;
        window = (window * Base + text[i]) % Mod;
        if (i > 0) power = power * Base % Mod;
    }
    for (int start = 0; ; start++)
    {
        if (window == target && string.CompareOrdinal(text, start, pattern, 0, m) == 0) return start;
        if (start + m >= n) return -1;
        // remove text[start], shift, add text[start + m]
        window = (window - text[start] * power % Mod + Mod) % Mod;
        window = (window * Base + text[start + m]) % Mod;
    }`,
        `    var result = new List<string>();
    if (s.Length < k) return result;
    var seen = new Dictionary<long, int>();          // hash -> the first start with that hash
    var reported = new HashSet<long>();
    long hash = 0, power = 1;
    for (int i = 0; i < k; i++)
    {
        hash = (hash * Base + s[i]) % Mod;
        if (i > 0) power = power * Base % Mod;
    }
    for (int start = 0; ; start++)
    {
        int first;
        if (seen.TryGetValue(hash, out first))
        {
            // confirm, to be safe from collisions
            if (!reported.Contains(hash) && string.CompareOrdinal(s, first, s, start, k) == 0)
            {
                reported.Add(hash);
                result.Add(s.Substring(first, k));
            }
        }
        else seen[hash] = start;
        if (start + k >= s.Length) break;
        hash = (hash - s[start] * power % Mod + Mod) % Mod;
        hash = (hash * Base + s[start + k]) % Mod;
    }
    return result;`,
      ),
      expectedOutput: "10 3 -1 0\nAAAAACCCCC,CCCCCAAAAA\nAAAAAAAAAA\n0\n7 4\n",
    }),
    csPractice({
      slug: "string-processing",
      title: L("Practice: Compression, the minimum window, IPv4", "Практика: Стиснення, мінімальне вікно, IPv4"),
      starter: processing(`    return s;`, NOT_DONE, NOT_DONE),
      solution: processing(
        `    var sb = new StringBuilder();
    for (int i = 0; i < s.Length; )
    {
        int j = i;
        while (j < s.Length && s[j] == s[i]) j++;
        sb.Append(s[i]);
        if (j - i > 1) sb.Append(j - i);
        i = j;
    }
    return sb.ToString();`,
        `    var need = new Dictionary<char, int>();
    foreach (var c in t) { int n; need.TryGetValue(c, out n); need[c] = n + 1; }
    int missing = t.Length, left = 0, bestStart = 0, bestLength = int.MaxValue;
    for (int right = 0; right < s.Length; right++)
    {
        int count;
        if (need.TryGetValue(s[right], out count))
        {
            if (count > 0) missing--;
            need[s[right]] = count - 1;                 // negative = more than needed
        }
        while (missing == 0)                            // valid: shrink from the left
        {
            if (right - left + 1 < bestLength) { bestLength = right - left + 1; bestStart = left; }
            if (need.TryGetValue(s[left], out count))
            {
                need[s[left]] = count + 1;
                if (count + 1 > 0) missing++;
            }
            left++;
        }
    }
    return bestLength == int.MaxValue ? "" : s.Substring(bestStart, bestLength);`,
        `    var parts = s.Split('.');
    if (parts.Length != 4) return false;
    foreach (var p in parts)
    {
        if (p.Length == 0 || p.Length > 3) return false;
        if (p.Length > 1 && p[0] == '0') return false;
        int value = 0;
        foreach (var c in p)
        {
            if (c < '0' || c > '9') return false;
            value = value * 10 + (c - '0');
        }
        if (value > 255) return false;
    }
    return true;`,
      ),
      expectedOutput: "[a3bc2d4] [abc] [] [z12]\nBANC [] aa t stri\nTrue True False False False False False True False False\n",
    }),
  ],
};
