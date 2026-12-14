A small shop keeps its products in an `Inventory`: an object whose keys are SKUs. Never change an inventory in place: every function returns a **new** object. Write:

- `addProduct(inventory, product)`: adds the product under its SKU; a SKU that already exists throws `Error("Duplicate SKU: <sku>")`;
- `restock(inventory, sku, quantity)`: a new inventory where that product has `quantity` more in stock (the product object is new too); an unknown SKU throws `Error("Unknown SKU: <sku>")`;
- `skusByTag(inventory)`: for each tag, the SKUs that have it, sorted;
- `lowStock(inventory, limit)`: products with stock below `limit`, the smallest stock first, as `"<name> (<stock>)"`.

## Expected output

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
