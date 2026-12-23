import type { ModuleDef } from "../types";
import { csPractice, L, lecture, program, q, quiz } from "./shared";

const NOT_DONE = "throw new NotImplementedException();";

const SHOW = `static string Show(List<int[]> intervals)
{
    return string.Join(" ", intervals.Select(i => "[" + i[0] + "," + i[1] + "]"));
}`;

// ---------- Intervals ----------

const intervals = (merge: string, insert: string, rooms: string) =>
  program({
    members: `${SHOW}

// Merges overlapping intervals ([1,3] and [2,6] overlap; so do [1,4] and [4,5]); the result is sorted by start
static List<int[]> Merge(int[][] items)
{
${merge}
}

// Inserts a new interval into a sorted list of non-overlapping intervals, merging where needed
static List<int[]> Insert(int[][] sorted, int[] added)
{
${insert}
}

// The minimum number of rooms for meetings [start, end) so that no two meetings share a room at the same time
static int Rooms(int[][] meetings)
{
${rooms}
}`,
    main: `Console.WriteLine(Show(Merge(new[] { new[] { 1, 3 }, new[] { 8, 10 }, new[] { 2, 6 }, new[] { 15, 18 }, new[] { 17, 20 } })));
Console.WriteLine(Show(Merge(new[] { new[] { 1, 4 }, new[] { 4, 5 } })) + " | " + Show(Merge(new[] { new[] { 1, 10 }, new[] { 2, 3 }, new[] { 4, 5 } })));
Console.WriteLine(Show(Insert(new[] { new[] { 1, 2 }, new[] { 3, 5 }, new[] { 6, 7 }, new[] { 8, 10 }, new[] { 12, 16 } }, new[] { 4, 8 })));
Console.WriteLine(Show(Insert(new[] { new[] { 1, 3 }, new[] { 6, 9 } }, new[] { 10, 11 })) + " | " + Show(Insert(new int[0][], new[] { 5, 7 })));
Console.WriteLine(Rooms(new[] { new[] { 0, 30 }, new[] { 5, 10 }, new[] { 15, 20 } }));
Console.WriteLine(Rooms(new[] { new[] { 7, 10 }, new[] { 2, 4 } }));
Console.WriteLine(Rooms(new[] { new[] { 1, 5 }, new[] { 5, 10 }, new[] { 10, 15 } }));
Console.WriteLine(Rooms(new[] { new[] { 1, 10 }, new[] { 2, 9 }, new[] { 3, 8 }, new[] { 4, 7 }, new[] { 8, 12 } }));`,
  });

// ---------- Classic greedy choices ----------

const classics = (maxMeetings: string, jump: string, gas: string) =>
  program({
    members: `// The largest number of non-overlapping meetings [start, end) one person can attend
static int MaxMeetings(int[][] meetings)
{
${maxMeetings}
}

// a[i] is the longest jump from position i; the fewest jumps to reach the last position (it is always reachable)
static int MinJumps(int[] a)
{
${jump}
}

// The station index to start a full circle from (gas[i] litres at station i, cost[i] to drive to the next), or -1
static int StartStation(int[] gas, int[] cost)
{
${gas}
}`,
    main: `Console.WriteLine(MaxMeetings(new[] { new[] { 1, 3 }, new[] { 2, 4 }, new[] { 3, 5 }, new[] { 0, 7 }, new[] { 5, 9 }, new[] { 8, 10 } }));
Console.WriteLine(MaxMeetings(new[] { new[] { 1, 2 }, new[] { 1, 2 }, new[] { 1, 2 } }) + " " + MaxMeetings(new int[0][]));
Console.WriteLine(MinJumps(new[] { 2, 3, 1, 1, 4 }) + " " + MinJumps(new[] { 2, 3, 0, 1, 4 }) + " " + MinJumps(new[] { 0 }) + " " + MinJumps(new[] { 1, 1, 1, 1 }));
var far = new int[100000];
for (int i = 0; i < far.Length; i++) far[i] = 3;
Console.WriteLine(MinJumps(far));
Console.WriteLine(StartStation(new[] { 1, 2, 3, 4, 5 }, new[] { 3, 4, 5, 1, 2 }));
Console.WriteLine(StartStation(new[] { 2, 3, 4 }, new[] { 3, 4, 3 }));
Console.WriteLine(StartStation(new[] { 5 }, new[] { 4 }));`,
  });

// ---------- Greedy with a heap or counting ----------

const scheduling = (tasks: string, cookies: string, coins: string) =>
  program({
    members: `// CPU tasks named by letters; the same task needs at least n other slots between two runs (idle if needed).
// The minimum total number of slots.
static int LeastSlots(char[] tasks, int n)
{
${tasks}
}

// children[i] is a child's greed, cookies[j] a cookie's size; a child is happy with a cookie at least as big as the greed.
// The largest number of happy children, one cookie each.
static int HappyChildren(int[] children, int[] cookies)
{
${cookies}
}

// Greedy change: always take the largest coin that fits. Returns the coins used, or null if it gets stuck.
static List<int> GreedyChange(int[] coins, int amount)
{
${coins}
}`,
    main: `Console.WriteLine(LeastSlots("AAABBB".ToCharArray(), 2));
Console.WriteLine(LeastSlots("AAABBB".ToCharArray(), 0));
Console.WriteLine(LeastSlots("AAAAAABCDEFG".ToCharArray(), 2));
Console.WriteLine(LeastSlots("ABCDE".ToCharArray(), 4));

Console.WriteLine(HappyChildren(new[] { 1, 2, 3 }, new[] { 1, 1 }) + " " + HappyChildren(new[] { 1, 2 }, new[] { 1, 2, 3 }) + " " + HappyChildren(new[] { 5, 10, 2 }, new[] { 3, 8, 1, 6 }));

var euro = GreedyChange(new[] { 1, 2, 5, 10, 20, 50 }, 88);
Console.WriteLine(string.Join("+", euro) + " (" + euro.Count + " coins)");
var odd = GreedyChange(new[] { 1, 3, 4 }, 6);
Console.WriteLine(string.Join("+", odd) + " (" + odd.Count + " coins; 3+3 would be 2)");
var stuck = GreedyChange(new[] { 4, 7 }, 8);
Console.WriteLine(stuck == null ? "stuck (4+4 exists)" : string.Join("+", stuck));`,
  });

export const greedyModule: ModuleDef = {
  slug: "greedy",
  title: L("Greedy algorithms and intervals", "Жадібні алгоритми та інтервали"),
  slides: [
    lecture("greedy", L("When the locally best choice is globally best", "Коли локально найкращий вибір найкращий і глобально")),
    lecture("intervals", L("Interval problems", "Задачі на інтервали")),
    quiz("greedy-quiz", L("Quiz: Greedy algorithms", "Квіз «Жадібні алгоритми»"), [
      q(
        "what",
        L("What is a greedy algorithm?", "Що таке жадібний алгоритм?"),
        [
          L("One that takes the best-looking choice now", "Той, що бере найкращий на вигляд вибір зараз"),
          L("One that tries every possibility", "Такий, що перебирає всі можливості"),
          L("One that uses a lot of memory", "Такий, що використовує багато пам'яті"),
          L("Any algorithm with a loop", "Будь-який алгоритм із циклом"),
        ],
        "a",
        L(
            "One that makes the choice that looks best right now and never reconsiders it; it's correct only when that local choice can be proven safe",
            "Такий, що робить вибір, найкращий саме зараз, і ніколи його не переглядає; він правильний лише тоді, коли безпечність цього локального вибору можна довести",
          ),
      ),
      q(
        "activity",
        L("To attend the most non-overlapping meetings, which meeting should you pick next?", "Щоб відвідати найбільше зустрічей, що не перекриваються, яку зустріч обирати наступною?"),
        [
          L("The one that starts first", "Ту, що починається першою"),
          L("The shortest one", "Найкоротшу"),
          L("The one that ends first", "Ту, що закінчується першою"),
          L("The longest one", "Найдовшу"),
        ],
        "c",
        L("The one that ends first among those that start after the last chosen one ends", "Ту, що закінчується першою серед тих, що починаються після кінця останньої обраної"),
      ),
      q(
        "coins",
        L("Does the greedy \"take the largest coin that fits\" always give the fewest coins?", "Чи завжди жадібне «брати найбільшу монету, що вміщається» дає найменше монет?"),
        [
          L("Yes, for any coin system", "Так, для будь-якої системи монет"),
          L("Only for some coin systems", "Лише для деяких систем монет"),
          L("Never", "Ніколи"),
          L("Only if the amount is even", "Лише якщо сума парна"),
        ],
        "b",
        L(
            "Only for some coin systems (like euro or hryvnia coins). With coins {1, 3, 4} and amount 6 it gives 4+1+1 instead of 3+3; dynamic programming is always right",
            "Лише для деяких систем монет (як євро чи гривня). З монетами {1, 3, 4} і сумою 6 він дає 4+1+1 замість 3+3; динамічне програмування завжди правильне",
          ),
      ),
      q(
        "merge",
        L("What's the first step of merging overlapping intervals?", "Який перший крок злиття інтервалів, що перекриваються?"),
        [L("Sort by end", "Сортувати за кінцем"), L("Sort by start", "Відсортувати за початком"), L("Use a hash set", "Узяти хеш-множину"), L("Sort by length", "Сортувати за довжиною")],
        "b",
        L("Sort by start, then extend the last merged interval or start a new one", "Сортувати за початком, потім розширювати останній злитий інтервал або починати новий"),
      ),
      q(
        "rooms",
        L("How do you compute the minimum number of meeting rooms?", "Як порахувати мінімальну кількість переговорних кімнат?"),
        [
          L("The most meetings in progress at one moment", "Найбільша кількість зустрічей в один момент"),
          L("The number of meetings", "Кількість зустрічей"),
          L("The longest meeting divided by the shortest", "Найдовша зустріч, поділена на найкоротшу"),
          L("The number of distinct start times", "Кількість різних часів початку"),
        ],
        "a",
        L(
            "The maximum number of meetings in progress at one moment: sort start and end times and sweep, or keep a min-heap of end times",
            "Максимальна кількість зустрічей, що йдуть одночасно: відсортувати часи початку й кінця та пройти по них, або тримати мін-купу часів завершення",
          ),
      ),
      q(
        "proof",
        L("How do you convince yourself (and the interviewer) that a greedy choice is correct?", "Як переконати себе (й інтерв'юера), що жадібний вибір правильний?"),
        [
          L("Run it on one example", "Запустити на одному прикладі"),
          L("An exchange argument", "Аргумент обміну"),
          L("Greedy algorithms are always correct", "Жадібні алгоритми завжди правильні"),
          L("By measuring the speed", "Виміряти швидкість"),
        ],
        "b",
        L(
            "An exchange argument: take any optimal solution that differs from the greedy one and show you can swap in the greedy choice without making it worse",
            "Аргумент обміну: візьміть будь-який оптимальний розв'язок, що відрізняється від жадібного, і покажіть, що туди можна підставити жадібний вибір, не погіршивши його",
          ),
      ),
      q(
        "jump",
        L("Jump game II (fewest jumps): why is a BFS-like greedy O(n)?", "Гра в стрибки II (найменше стрибків): чому жадібний підхід на кшталт BFS коштує O(n)?"),
        [
          L("It scans each position once", "Він переглядає кожну позицію раз"),
          L("It uses a heap", "Він використовує купу"),
          L("It's not; it's O(n²)", "Ні; це O(n²)"),
          L("It sorts the array first", "Він спершу сортує масив"),
        ],
        "a",
        L(
            "Positions reachable with k jumps form a contiguous range; scan it once to find how far k + 1 jumps reach, so each position is looked at once",
            "Позиції, досяжні за k стрибків, утворюють неперервний діапазон; один прохід ним показує, куди сягають k + 1 стрибків, тож кожну позицію переглядаємо раз",
          ),
      ),
    ]),
    csPractice({
      slug: "intervals-practice",
      title: L("Practice: Merge, insert, meeting rooms", "Практика: Злиття, вставка, переговорні кімнати"),
      starter: intervals(
        `    return items.ToList();`,
        NOT_DONE,
        `    return meetings.Length;`,
      ),
      solution: intervals(
        `    var sorted = items.OrderBy(i => i[0]).ToList();
    var result = new List<int[]>();
    foreach (var cur in sorted)
    {
        if (result.Count > 0 && cur[0] <= result[result.Count - 1][1])
            result[result.Count - 1][1] = Math.Max(result[result.Count - 1][1], cur[1]);   // overlaps: extend
        else
            result.Add(new[] { cur[0], cur[1] });
    }
    return result;`,
        `    var result = new List<int[]>();
    int i = 0, start = added[0], end = added[1];
    while (i < sorted.Length && sorted[i][1] < start) result.Add(sorted[i++]);           // entirely before
    while (i < sorted.Length && sorted[i][0] <= end)                                      // overlapping: absorb
    {
        start = Math.Min(start, sorted[i][0]);
        end = Math.Max(end, sorted[i][1]);
        i++;
    }
    result.Add(new[] { start, end });
    while (i < sorted.Length) result.Add(sorted[i++]);                                    // entirely after
    return result;`,
        `    var starts = meetings.Select(m => m[0]).OrderBy(x => x).ToArray();
    var ends = meetings.Select(m => m[1]).OrderBy(x => x).ToArray();
    int rooms = 0, best = 0, e = 0;
    foreach (var s in starts)
    {
        while (e < ends.Length && ends[e] <= s) { e++; rooms--; }   // meetings that ended free their rooms first
        rooms++;
        best = Math.Max(best, rooms);
    }
    return best;`,
      ),
      expectedOutput: "[1,6] [8,10] [15,20]\n[1,5] | [1,10]\n[1,2] [3,10] [12,16]\n[1,3] [6,9] [10,11] | [5,7]\n2\n1\n1\n4\n",
    }),
    csPractice({
      slug: "greedy-classics",
      title: L("Practice: Meetings, jumps and a gas station", "Практика: Зустрічі, стрибки й заправка"),
      starter: classics(`    return meetings.Length;`, `    return a.Length - 1;`, NOT_DONE),
      solution: classics(
        `    int count = 0, freeAt = int.MinValue;
    foreach (var m in meetings.OrderBy(m => m[1]))        // the earliest end first
    {
        if (m[0] < freeAt) continue;
        count++;
        freeAt = m[1];
    }
    return count;`,
        `    int jumps = 0, currentEnd = 0, farthest = 0;
    for (int i = 0; i < a.Length - 1; i++)
    {
        farthest = Math.Max(farthest, i + a[i]);
        if (i == currentEnd)                                // the range of the current jump count is used up
        {
            jumps++;
            currentEnd = farthest;
        }
    }
    return jumps;`,
        `    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.Length; i++)
    {
        total += gas[i] - cost[i];
        tank += gas[i] - cost[i];
        if (tank < 0) { start = i + 1; tank = 0; }          // can't reach i + 1 from any start so far
    }
    return total >= 0 ? start : -1;`,
      ),
      expectedOutput: "3\n1 0\n2 2 0 3\n33333\n3\n-1\n0\n",
    }),
    csPractice({
      slug: "greedy-scheduling",
      title: L("Practice: Task scheduler, cookies and the limits of greedy change", "Практика: Планувальник задач, печиво та межі жадібної решти"),
      starter: scheduling(`    return tasks.Length;`, NOT_DONE, NOT_DONE),
      solution: scheduling(
        `    var count = new int[26];
    foreach (var t in tasks) count[t - 'A']++;
    int max = count.Max();
    int tasksWithMax = count.Count(c => c == max);
    // the most frequent tasks form (max - 1) blocks of length n + 1, plus a last row of the tasks with that count
    return Math.Max(tasks.Length, (max - 1) * (n + 1) + tasksWithMax);`,
        `    var g = children.OrderBy(x => x).ToArray();
    var s = cookies.OrderBy(x => x).ToArray();
    int child = 0;
    foreach (var cookie in s)                       // the smallest cookie goes to the least greedy child it satisfies
        if (child < g.Length && cookie >= g[child]) child++;
    return child;`,
        `    var used = new List<int>();
    foreach (var coin in coins.OrderByDescending(c => c))
        while (amount >= coin) { used.Add(coin); amount -= coin; }
    return amount == 0 ? used : null;`,
      ),
      expectedOutput: "8\n6\n16\n5\n1 2 2\n50+20+10+5+2+1 (6 coins)\n4+1+1 (3 coins; 3+3 would be 2)\nstuck (4+4 exists)\n",
    }),
  ],
};

