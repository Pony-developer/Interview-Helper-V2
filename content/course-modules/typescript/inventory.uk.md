Невеликий магазин зберігає товари в `Inventory`: об'єкті, ключі якого — SKU. Ніколи не змінюйте склад на місці: кожна функція повертає **новий** об'єкт. Напишіть:

- `addProduct(inventory, product)`: додає товар під його SKU; якщо такий SKU вже є, кидає `Error("Duplicate SKU: <sku>")`;
- `restock(inventory, sku, quantity)`: новий склад, де цього товару на `quantity` більше (об'єкт товару теж новий); невідомий SKU кидає `Error("Unknown SKU: <sku>")`;
- `skusByTag(inventory)`: для кожного тегу — відсортовані SKU товарів із ним;
- `lowStock(inventory, limit)`: товари із залишком, меншим за `limit`, від найменшого залишку, у вигляді `"<name> (<stock>)"`.

## Очікуваний результат

```text
0 5 false
{
  tea: [ 'T-1' ],
  drinks: [ 'C-7', 'T-1' ],
  coffee: [ 'C-7' ],
  kitchen: [ 'M-2' ]
}
[ 'Green tea (4)' ]
Duplicate SKU: M-2
Unknown SKU: X-0
```
