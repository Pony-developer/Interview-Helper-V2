import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

// ---------- Your own hash map ----------

const hashMapTypes = (put: string, get: string, remove: string, resize: string) => `class Entry
{
    public string Key;
    public int Value;
    public Entry Next;   // the next entry in the same bucket (separate chaining)
}

class MyHashMap
{
    private Entry[] buckets = new Entry[4];
    public int Count { get; private set; }
    public int BucketCount { get { return buckets.Length; } }

    private int IndexOf(string key, int size)
    {
        // & 0x7FFFFFFF drops the sign bit, so the index is never negative
        return (key.GetHashCode() & 0x7FFFFFFF) % size;
    }

    // Adds the key, or replaces its value. Grows when Count would exceed 3/4 of the buckets.
    public void Put(string key, int value)
    {
${put}
    }

    public bool TryGet(string key, out int value)
    {
${get}
    }

    public bool Remove(string key)
    {
${remove}
    }

    private void Resize()
    {
${resize}
    }
}`;

const hashMapMain = `var map = new MyHashMap();
map.Put("apple", 3);
map.Put("pear", 5);
map.Put("apple", 7);
int v;
Console.WriteLine(map.TryGet("apple", out v) + " " + v);
Console.WriteLine(map.TryGet("plum", out v) + " " + v);
Console.WriteLine("count=" + map.Count);

for (int i = 0; i < 1000; i++) map.Put("key" + i, i * i);
Console.WriteLine("count=" + map.Count + " buckets=" + map.BucketCount);
Console.WriteLine(map.TryGet("key999", out v) + " " + v);
Console.WriteLine(map.Remove("key500") + " " + map.Remove("key500") + " " + map.TryGet("key500", out v));
Console.WriteLine(map.Remove("pear") + " count=" + map.Count);

long sum = 0;
for (int i = 0; i < 1000; i++) if (map.TryGet("key" + i, out v)) sum += v;
Console.WriteLine(sum);`;

const hashMap = (put: string, get: string, remove: string, resize: string) =>
  program({ types: hashMapTypes(put, get, remove, resize), members: "", main: hashMapMain });

// ---------- Hashing patterns ----------

const patterns = (group: string, firstUnique: string, consecutive: string) =>
  program({
    members: `// Groups the words that are anagrams of each other; groups and words keep the order of first appearance
static List<List<string>> GroupAnagrams(string[] words)
{
${group}
}

// The index of the first character that occurs only once, or -1
static int FirstUnique(string s)
{
${firstUnique}
}

// The length of the longest run of consecutive integers (in any order in the input), in O(n)
static int LongestConsecutive(int[] a)
{
${consecutive}
}`,
    main: `foreach (var g in GroupAnagrams(new[] { "eat", "tea", "tan", "ate", "nat", "bat" }))
    Console.WriteLine(string.Join(" ", g));
Console.WriteLine(GroupAnagrams(new string[0]).Count);

Console.WriteLine(FirstUnique("leetcode") + " " + FirstUnique("loveleetcode") + " " + FirstUnique("aabb") + " " + FirstUnique(""));

Console.WriteLine(LongestConsecutive(new[] { 100, 4, 200, 1, 3, 2 }));
Console.WriteLine(LongestConsecutive(new[] { 0, 3, 7, 2, 5, 8, 4, 6, 0, 1 }));
Console.WriteLine(LongestConsecutive(new int[0]));
var big = new int[300000];
for (int i = 0; i < big.Length; i++) big[i] = (int)((long)i * 7919 % 300000);   // 0..299999, shuffled
Console.WriteLine(LongestConsecutive(big));`,
  });

export const hashingModule: ModuleDef = {
  slug: "hashing",
  title: L("Hash tables", "Хеш-таблиці"),
  slides: [
    lecture("hash-tables", L("How a hash table works", "Як працює хеш-таблиця")),
    lecture("hashing-dotnet", L("Dictionary, HashSet, Equals and GetHashCode", "Dictionary, HashSet, Equals і GetHashCode")),
    lecture("hashing-patterns", L("Hashing patterns for interviews", "Патерни хешування для співбесід")),
    quiz("hashing-quiz", L("Quiz: Hash tables", "Квіз «Хеш-таблиці»"), [
      q(
        "lookup",
        L("What is the cost of `dict.ContainsKey(k)` on a `Dictionary` with n entries?", "Скільки коштує `dict.ContainsKey(k)` для `Dictionary` з n записів?"),
        [
          L("O(1) on average, O(n) at worst", "O(1) у середньому, O(n) у найгіршому випадку"),
          L("O(log n) always", "Завжди O(log n)"),
          L("O(n) always", "Завжди O(n)"),
          L("O(1) always, collisions are impossible", "Завжди O(1), колізії неможливі"),
        ],
        "a",
        L("O(1) on average, O(n) in the worst case when many keys land in the same bucket", "O(1) у середньому, O(n) у найгіршому випадку, коли багато ключів потрапляє в один кошик"),
      ),
      q(
        "contract",
        L("Which rule of `Equals` and `GetHashCode` must a dictionary key follow?", "Якого правила для `Equals` і `GetHashCode` мусить дотримуватися ключ словника?"),
        [
          L("Different objects must have different hash codes", "Різні об'єкти мусять мати різні хеш-коди"),
          L("If two keys are equal, their hash codes must be equal", "Якщо два ключі рівні, їхні хеш-коди мусять збігатися"),
          L("The hash code must be the memory address", "Хеш-код мусить бути адресою в пам'яті"),
          L("Only `Equals` matters; the dictionary never calls `GetHashCode`", "Важить лише `Equals`; словник ніколи не викликає `GetHashCode`"),
        ],
        "b",
        L(
            "If two keys are equal, their hash codes must be equal. Unequal keys may share a hash code (a collision)",
            "Якщо два ключі рівні, їхні хеш-коди мусять збігатися. Нерівні ключі можуть мати однаковий хеш-код (колізія)",
          ),
      ),
      q(
        "mutable-key",
        L(
          "You put an object into a `HashSet`, then change a field that `GetHashCode` uses. What happens?",
          "Ви додали об'єкт у `HashSet`, а потім змінили поле, яке використовує `GetHashCode`. Що станеться?",
        ),
        [
          L("The set moves it to the right bucket automatically", "Множина автоматично перенесе його в правильний кошик"),
          L("It stays in the old bucket and can't be found", "Він лишається в старому кошику, і його не знайти"),
          L("An exception is thrown", "Буде викинуто виняток"),
          L("Nothing, hashing is done only once when the program starts", "Нічого, хешування виконується лише раз на старті програми"),
        ],
        "b",
        L(
            "It stays in the old bucket, so `Contains` usually can't find it anymore: keys must not change while in a hash table",
            "Він лишається в старому кошику, тож `Contains` зазвичай більше його не знаходить: ключі не мають змінюватися, поки вони в хеш-таблиці",
          ),
      ),
      q(
        "load-factor",
        L("Why does a hash table grow (rehash) when it gets fuller?", "Навіщо хеш-таблиця збільшується (рехешує), коли заповнюється?"),
        [
          L("To keep the keys sorted", "Щоб ключі лишалися відсортованими"),
          L("To keep its chains short", "Щоб ланцюжки лишалися короткими"),
          L("To free memory", "Щоб звільнити пам'ять"),
          L("Because the hash function changes every second", "Бо хеш-функція змінюється щосекунди"),
        ],
        "b",
        L(
            "To keep the load factor (entries per bucket) low, so the chains stay short and lookups stay O(1). Rehashing is O(n) but rare, so inserts are O(1) amortized",
            "Щоб коефіцієнт заповнення (записів на кошик) лишався низьким, ланцюжки короткими, а пошук — O(1). Рехешування коштує O(n), але рідкісне, тож вставка O(1) амортизовано",
          ),
      ),
      q(
        "sorted",
        L("You need the keys in sorted order and lookups by key. What do you choose?", "Потрібні ключі у відсортованому порядку й пошук за ключем. Що оберете?"),
        [
          L("`Dictionary`, it keeps insertion order which is the same as sorted", "`Dictionary`, він зберігає порядок вставки, а це те саме, що сортування"),
          L("`SortedDictionary` (a balanced tree): O(log n) operations and keys in order", "`SortedDictionary` (збалансоване дерево): операції за O(log n) і ключі по порядку"),
          L("`HashSet`", "`HashSet`"),
          L("`List` and `Contains`", "`List` і `Contains`"),
        ],
        "b",
      ),
      q(
        "anagram-key",
        L("To group anagrams with a dictionary, what makes a good key for a word?", "Що буде добрим ключем слова, щоб групувати анаграми словником?"),
        [
          L("The word's length", "Довжина слова"),
          L("The first letter", "Перша літера"),
          L("Its letters sorted", "Його відсортовані літери"),
          L("`word.GetHashCode()`", "`word.GetHashCode()`"),
        ],
        "c",
        L(
            "Its letters sorted (`\"tea\"` → `\"aet\"`), or its 26 letter counts: all anagrams map to the same key",
            "Його відсортовані літери (`\"tea\"` → `\"aet\"`) або 26 лічильників літер: усі анаграми мають той самий ключ",
          ),
      ),
      q(
        "ignore-case",
        L(
          "How do you make a `Dictionary<string, int>` treat \"Apple\" and \"apple\" as the same key?",
          "Як зробити, щоб `Dictionary<string, int>` вважав \"Apple\" і \"apple\" тим самим ключем?",
        ),
        [
          L("It's impossible", "Це неможливо"),
          L("Override `string.GetHashCode`", "Перевизначити `string.GetHashCode`"),
          L("Pass a comparer", "Передати компаратор"),
          L("Call `ToUpper()` on the dictionary", "Викликати `ToUpper()` у словника"),
        ],
        "c",
        L("Pass a comparer: `new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)`", "Передати компаратор: `new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)`"),
      ),
      q(
        "modify-in-foreach",
        L(
          "Inside `foreach (var kv in dict)` on .NET 8 or later, which operation throws `InvalidOperationException` on the next step?",
          "Усередині `foreach (var kv in dict)` на .NET 8 чи новішому: яка операція призведе до `InvalidOperationException` на наступному кроці?",
        ),
        [
          L("`dict.Remove(kv.Key)`", "`dict.Remove(kv.Key)`"),
          L("`dict.ContainsKey(key)`", "`dict.ContainsKey(key)`"),
          L("Adding a new key", "Додавання нового ключа"),
          L("All of them", "Усі вони"),
        ],
        "c",
        L(
          "Since .NET Core 3.0, `Remove` and `Clear` don't invalidate the enumerator of a `Dictionary` or `HashSet`; adding does. On .NET Framework, where Dataverse plug-ins run, removing throws too",
          "Починаючи з .NET Core 3.0, `Remove` і `Clear` не роблять недійсним перебирач `Dictionary` чи `HashSet`, а додавання робить. На .NET Framework, де виконуються плагіни Dataverse, видалення теж кидає виняток",
        ),
      ),
    ]),
    csPractice({
      slug: "own-hash-map",
      title: L("Practice: Your own hash map", "Практика: Власна хеш-таблиця"),
      starter: hashMap(`        ${NOT_DONE}`, `        ${NOT_DONE}`, `        ${NOT_DONE}`, `        ${NOT_DONE}`),
      solution: hashMap(
        `        int i = IndexOf(key, buckets.Length);
        for (var e = buckets[i]; e != null; e = e.Next)
            if (e.Key == key) { e.Value = value; return; }
        if (Count + 1 > buckets.Length * 3 / 4)
        {
            Resize();
            i = IndexOf(key, buckets.Length);
        }
        buckets[i] = new Entry { Key = key, Value = value, Next = buckets[i] };
        Count++;`,
        `        for (var e = buckets[IndexOf(key, buckets.Length)]; e != null; e = e.Next)
            if (e.Key == key) { value = e.Value; return true; }
        value = 0;
        return false;`,
        `        int i = IndexOf(key, buckets.Length);
        Entry prev = null;
        for (var e = buckets[i]; e != null; prev = e, e = e.Next)
        {
            if (e.Key != key) continue;
            if (prev == null) buckets[i] = e.Next; else prev.Next = e.Next;
            Count--;
            return true;
        }
        return false;`,
        `        var old = buckets;
        buckets = new Entry[old.Length * 2];
        foreach (var head in old)
        {
            for (var e = head; e != null; )
            {
                var next = e.Next;
                int i = IndexOf(e.Key, buckets.Length);
                e.Next = buckets[i];
                buckets[i] = e;
                e = next;
            }
        }`,
      ),
      expectedOutput: "True 7\nFalse 0\ncount=2\ncount=1002 buckets=2048\nTrue 998001\nTrue False False\nTrue count=1000\n332583500\n",
    }),
    csPractice({
      slug: "hashing-patterns-practice",
      title: L("Practice: Anagrams, unique characters, consecutive runs", "Практика: Анаграми, унікальні символи, послідовні серії"),
      starter: patterns(
        `    var result = new List<List<string>>();
    foreach (var w in words) result.Add(new List<string> { w });
    return result;`,
        NOT_DONE,
        `    // sorting would be O(n log n)
    ${NOT_DONE}`,
      ),
      solution: patterns(
        `    var groups = new Dictionary<string, List<string>>();
    var result = new List<List<string>>();
    foreach (var w in words)
    {
        var chars = w.ToCharArray();
        Array.Sort(chars);
        var key = new string(chars);
        List<string> group;
        if (!groups.TryGetValue(key, out group))
        {
            group = new List<string>();
            groups[key] = group;
            result.Add(group);
        }
        group.Add(w);
    }
    return result;`,
        `    var count = new Dictionary<char, int>();
    foreach (var c in s)
    {
        int n;
        count.TryGetValue(c, out n);
        count[c] = n + 1;
    }
    for (int i = 0; i < s.Length; i++)
        if (count[s[i]] == 1) return i;
    return -1;`,
        `    var set = new HashSet<int>(a);
    int best = 0;
    foreach (var x in set)
    {
        if (set.Contains(x - 1)) continue;   // not the start of a run
        int length = 1;
        while (set.Contains(x + length)) length++;
        best = Math.Max(best, length);
    }
    return best;`,
      ),
      expectedOutput: "eat tea ate\ntan nat\nbat\n0\n0 2 -1 -1\n4\n9\n0\n300000\n",
    }),
  ],
};
