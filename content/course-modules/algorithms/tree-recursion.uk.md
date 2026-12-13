Майже кожна задача на бінарне дерево має короткий рекурсивний розв'язок однієї форми:

```csharp
static Result Solve(TreeNode node)
{
    if (node == null) return /* відповідь для порожнього дерева */;
    var left = Solve(node.Left);
    var right = Solve(node.Right);
    return /* поєднати left, right і node */;
}
```

Питання, на які треба відповісти: **що функція повертає для піддерева** і **яка відповідь для `null`**?

## Повертаємо значення вгору (зворотний обхід)

```csharp
static int MaxDepth(TreeNode n) => n == null ? 0 : 1 + Math.Max(MaxDepth(n.Left), MaxDepth(n.Right));
static int Size(TreeNode n)     => n == null ? 0 : 1 + Size(n.Left) + Size(n.Right);
static int Sum(TreeNode n)      => n == null ? 0 : n.Value + Sum(n.Left) + Sum(n.Right);
static TreeNode Invert(TreeNode n)
{
    if (n == null) return null;
    var left = Invert(n.Left);
    n.Left = Invert(n.Right);
    n.Right = left;
    return n;
}
```

## Коли відповідь — не те, що повертаємо

**Діаметр** (найдовший шлях між будь-якими двома вузлами, у ребрах): шлях через вузол — це `height(left) + height(right)`, але батькові від дитини потрібна **висота**. Тож повертаємо висоту, а відповідь оновлюємо збоку:

```csharp
static int Height(TreeNode node, ref int best)
{
    if (node == null) return 0;
    int l = Height(node.Left, ref best), r = Height(node.Right, ref best);
    best = Math.Max(best, l + r);
    return 1 + Math.Max(l, r);
}
```

Той самий трюк розв'язує **максимальну суму шляху** (з від'ємними значеннями: внесок дитини обмежуємо знизу нулем), **найдовший шлях з однаковими значеннями** і «кількість добрих вузлів».

## Дві відповіді за один прохід

**Чи збалансоване дерево?** Наївна версія викликає `Height` у кожному вузлі: O(n²) на ланцюжку. Натомість повертайте висоту або −1 як «незбалансоване» й зупиняйтеся раніше:

```csharp
static int CheckedHeight(TreeNode n)
{
    if (n == null) return 0;
    int l = CheckedHeight(n.Left);  if (l < 0) return -1;
    int r = CheckedHeight(n.Right); if (r < 0 || Math.Abs(l - r) > 1) return -1;
    return 1 + Math.Max(l, r);
}
```

## Передаємо інформацію вниз (прямий обхід)

**Сума шляху:** віднімаємо значення вузла дорогою вниз; у листку перевіряємо, чи залишок нуль. **Перевірка дерева пошуку:** передаємо вниз допустимий діапазон `(min, max)`. **Надрукувати всі шляхи від кореня до листків:** передаємо шлях і повертаємося.

## Два дерева одночасно

**Однакові дерева / симетричне дерево / піддерево:** рекурсія на парах вузлів.

```csharp
static bool Mirror(TreeNode a, TreeNode b)
{
    if (a == null || b == null) return a == b;      // обидва порожні: true; один порожній: false
    return a.Value == b.Value && Mirror(a.Left, b.Right) && Mirror(a.Right, b.Left);
}
```

## Найнижчий спільний предок

LCA вузлів p і q — найглибший вузол, під яким є обидва (або який сам є одним із них):

```csharp
static TreeNode Lca(TreeNode node, int p, int q)
{
    if (node == null || node.Value == p || node.Value == q) return node;
    var left = Lca(node.Left, p, q);
    var right = Lca(node.Right, p, q);
    if (left != null && right != null) return node;   // по одному з кожного боку: тут точка розгалуження
    return left ?? right;                              // обидва з одного боку, передаємо вгору
}
```

O(n), один прохід. У дереві пошуку простіше: ідемо вниз від кореня; перший вузол, значення якого лежить між p і q, і є LCA (O(h)).

## Серіалізація

Щоб зберегти дерево й відновити **ту саму форму**, одного прямого обходу мало: `1,2,3` може бути кількома деревами. Записуйте маркер для кожної відсутньої дитини: `1,2,#,#,3,4,#,#,5,#,#`. Зворотне читання — та сама рекурсія прямого обходу: читаємо токен; `#` означає null; інакше створюємо вузол і читаємо його ліве й праве піддерева.
