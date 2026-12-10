## Big O

Big O показує, як зростає кількість кроків із розміром даних. Сталі множники відкидають: важлива форма кривої.

| | Назва | 1 000 елементів | Приклад |
| --- | --- | --- | --- |
| O(1) | стала | 1 | `map.get(key)` |
| O(log n) | логарифмічна | 10 | бінарний пошук |
| O(n) | лінійна | 1 000 | один цикл |
| O(n log n) | | 10 000 | добре сортування |
| O(n²) | квадратична | 1 000 000 | цикл у циклі |
| O(2ⁿ) | експоненційна | більше, ніж атомів у Всесвіті | усі підмножини |

## Чотири прийоми, що розв'язують більшість задач

**1. Хеш-таблиця: «чи я це вже бачив?»** Перетворює O(n²) на O(n):

```js
function twoSum(nums, target) {
  const seen = new Map();                 // value → index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}
console.log(twoSum([2, 7, 11, 15], 9)); // [ 0, 1 ]
```

**2. Два вказівники**, по одному з кожного кінця (часто у відсортованому масиві):

```js
function hasPair(sorted, target) {
  let l = 0, r = sorted.length - 1;
  while (l < r) {
    const sum = sorted[l] + sorted[r];
    if (sum === target) return true;
    if (sum < target) l++; else r--;
  }
  return false;
}
```

**3. Ковзне вікно** для «найкращого суцільного шматка». Правий край вікна йде вперед, а лівий підтягується, коли порушено умову:

```js
function maxSum(nums, size) {
  let sum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (i >= size) sum -= nums[i - size];
    if (i >= size - 1) best = Math.max(best, sum);
  }
  return best;
}
console.log(maxSum([1, 9, 2, 8, 3], 2)); // 11
```

**4. Бінарний пошук**: щоразу ділимо відсортований діапазон навпіл.

## На співбесіді

Спершу назвіть просте розв'язання та його складність, потім поліпшуйте. Запитайте про крайні випадки: порожній ввід, повтори, від'ємні числа. Думайте вголос.
