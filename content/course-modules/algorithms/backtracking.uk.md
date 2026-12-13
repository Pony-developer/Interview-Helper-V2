**Перебір із поверненням** (backtracking) досліджує кожен можливий розв'язок, будуючи його крок за кроком і **скасовуючи** останній крок, коли той нікуди не веде. Це пошук у глибину деревом виборів.

## Шаблон

```csharp
static void Backtrack(State state, List<Answer> result)
{
    if (IsComplete(state)) { result.Add(Copy(state)); return; }

    foreach (var choice in Choices(state))
    {
        if (!IsValid(state, choice)) continue;   // відсікання
        Apply(state, choice);                    // 1. обрати
        Backtrack(state, result);                // 2. дослідити
        Undo(state, choice);                     // 3. скасувати
    }
}
```

Кожен розв'язок перебором — це цей шаблон із чотирма заповненими місцями: **коли розв'язок завершено, які є варіанти, що допустимо, як застосувати й скасувати**.

Дві деталі, через які стається більшість помилок:

- **Копіюйте, коли записуєте:** `result.Add(new List<int>(current))`. `current` спільний для всіх гілок і ще змінюватиметься.
- **Скасовуйте рівно те, що зробили:** `current.RemoveAt(current.Count - 1)`, `used[i] = false`, `sb.Length--`.

## Підмножини: взяти чи пропустити

Для кожного елемента два варіанти: взяти чи пропустити. n елементів → 2ⁿ листків.

```csharp
static void Subsets(int[] a, int i, List<int> current, List<List<int>> result)
{
    if (i == a.Length) { result.Add(new List<int>(current)); return; }
    Subsets(a, i + 1, current, result);         // пропустити a[i]
    current.Add(a[i]);
    Subsets(a, i + 1, current, result);         // взяти a[i]
    current.RemoveAt(current.Count - 1);
}
```

```text
                     []
       пропустити 1 /    \ взяти 1
                []        [1]
              /   \      /    \
            []    [2]  [1]   [1,2]       ... і ще один рівень для 3
```

Інший погляд: кожна підмножина з n елементів — це n-бітове число. `for (int mask = 0; mask < 1 << n; mask++)` і беремо елемент `i`, коли встановлено біт `i`. Зручно для n ≤ 20.

## Перестановки: обрати невикористаний елемент

У кожній позиції може стояти будь-який ще не використаний елемент: n · (n−1) · … · 1 = n! листків.

```csharp
static void Permute(int[] a, bool[] used, List<int> current, List<List<int>> result)
{
    if (current.Count == a.Length) { result.Add(new List<int>(current)); return; }
    for (int i = 0; i < a.Length; i++)
    {
        if (used[i]) continue;
        used[i] = true; current.Add(a[i]);
        Permute(a, used, current, result);
        current.RemoveAt(current.Count - 1); used[i] = false;
    }
}
```

## Комбінації: лише вперед

Щоб обрати **k з n** без урахування порядку, передавайте індекс `start` і беріть лише елементи на ньому чи після нього. Тоді `[1,2]` і `[2,1]` не з'являться обидва.

```csharp
static void Combine(int n, int k, int start, List<int> current, List<List<int>> result)
{
    if (current.Count == k) { result.Add(new List<int>(current)); return; }
    for (int i = start; i <= n; i++)
    {
        current.Add(i);
        Combine(n, k, i + 1, current, result);   // i + 1: кожне число щонайбільше раз
        current.RemoveAt(current.Count - 1);
    }
}
```

**Сума комбінацій** (кожного кандидата можна брати повторно) рекурсує з `i` замість `i + 1`.

## Складність

Перебір із поверненням за природою експоненційний; уже сам вивід може бути експоненційним.

| Задача | Листків | Загальна робота |
| --- | --- | --- |
| підмножини | 2ⁿ | O(n · 2ⁿ) разом із копіюванням |
| перестановки | n! | O(n · n!) |
| k-комбінації | C(n, k) | O(k · C(n, k)) |
| N ферзів | значно менше за nⁿ завдяки відсіканню | експоненційно |

Тому обмеження в задачах на перебір крихітні: n ≤ 10–20. Якщо n дорівнює 1 000, задача хоче чогось іншого (жадібного підходу, ДП).
