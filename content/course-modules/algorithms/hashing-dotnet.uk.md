## Хеш-колекції .NET

| Тип | Що це | Примітки |
| --- | --- | --- |
| `Dictionary<TKey, TValue>` | ключ → значення | словник за замовчуванням |
| `HashSet<T>` | множина ключів | `UnionWith`, `IntersectWith`, `ExceptWith`, `IsSubsetOf` |
| `ConcurrentDictionary<,>` | потокобезпечний словник | `GetOrAdd`, `AddOrUpdate` |
| `SortedDictionary<,>` / `SortedSet<T>` | **дерево**, а не хеш | O(log n), ключі по порядку, `Min`, `Max`, `GetViewBetween` |
| `SortedList<,>` | два відсортовані масиви | пошук O(log n), вставка O(n); компактний |
| `Lookup<TKey, T>` (`ToLookup`) | ключ → багато значень | лише для читання, з LINQ |

## Як правильно користуватися `Dictionary`

```csharp
// один пошук замість двох (ContainsKey + індексатор)
int count;
if (counts.TryGetValue(word, out count)) counts[word] = count + 1;
else counts[word] = 1;

// коротше: TryGetValue лишає 0 у count, якщо ключа немає
counts.TryGetValue(word, out count);
counts[word] = count + 1;

// індексатор кидає KeyNotFoundException для відсутнього ключа; Add кидає для дубліката
dict[key] = value;     // вставка або перезапис: ніколи не кидає
dict.Add(key, value);  // кидає ArgumentException, якщо ключ є

// групування значень під ключем
List<string> list;
if (!groups.TryGetValue(key, out list)) groups[key] = list = new List<string>();
list.Add(item);
```

**Порядок перебору.** `Dictionary`, у який лише додавали, перебирає елементи в порядку вставки, але це деталь реалізації, а не обіцянка: після видалень порядок змінюється. Якщо порядок важливий, тримайте окремий `List` або беріть відсортовану колекцію.

**Не змінюйте під час перебору.** `foreach (var kv in dict) dict.Remove(kv.Key);` кидає `InvalidOperationException`. Спершу зберіть ключі: `foreach (var k in dict.Keys.ToList())`.

## Контракт `Equals` / `GetHashCode`

Словник знаходить кошик через `GetHashCode`, а потім підтверджує ключ через `Equals`. Тож:

1. **Рівні об'єкти мусять мати рівні хеш-коди.** Якщо перевизначаєте `Equals`, перевизначте й `GetHashCode` за тими самими полями.
2. Нерівні об'єкти *можуть* мати однаковий хеш-код. Це просто колізія: коректно, але повільніше.
3. Хеш-код **не має змінюватися**, поки об'єкт є ключем. Використовуйте незмінні поля.

```csharp
class Point
{
    public readonly int X, Y;
    public Point(int x, int y) { X = x; Y = y; }

    public override bool Equals(object obj)
    {
        var p = obj as Point;
        return p != null && p.X == X && p.Y == Y;
    }

    public override int GetHashCode()
    {
        unchecked { return X * 397 ^ Y; }   // або HashCode.Combine(X, Y) у .NET Core
    }
}
```

Без перевизначень два об'єкти `new Point(1, 2)` — **різні ключі**: за замовчуванням порівнюються посилання. `struct`, `record` із C# 9 чи кортеж `(int, int)` отримують рівність за значенням безкоштовно, тож `new HashSet<(int, int)>()` — найшвидший спосіб зберігати відвідані клітинки сітки.

## Власні компаратори

Замість зміни класу ключа передайте `IEqualityComparer<T>`:

```csharp
var users = new Dictionary<string, User>(StringComparer.OrdinalIgnoreCase);
users["Anna"] = anna;
Console.WriteLine(users.ContainsKey("ANNA"));   // True
```

Для ідентифікаторів, ключів і назв файлів беріть `StringComparer.Ordinal` (побайтово, найшвидше) або `OrdinalIgnoreCase`. Компаратори з урахуванням культури — для тексту, який бачать люди.

## Хеш-множини в алгоритмах

```csharp
var seen = new HashSet<int>();
foreach (var x in a)
    if (!seen.Add(x)) Console.WriteLine("дублікат: " + x);   // Add повертає false, якщо вже є

var common = new HashSet<int>(a);
common.IntersectWith(b);            // O(n + m)
```

`HashSet.Add`, що повертає `bool`, — зручний спосіб перевірити й вставити за один пошук.
