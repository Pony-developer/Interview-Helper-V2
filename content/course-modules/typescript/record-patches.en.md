A CRM keeps `Account` records. Implement generic helpers whose signatures are built from utility types:

- `pick(obj, ...keys)` and `omit(obj, ...keys)`: new objects with only / without the given keys (don't change `obj`);
- `applyPatch(entity, patch)`: a new entity with the patch applied. The `id` never changes, even if someone sneaks it into the patch;
- `changes(before, after)`: the properties whose values differ, with the values from `after` (a property added in `after` counts too);
- `countBy(items, keyOf)`: how many items fall under each key.

## Expected output

```text
{ name: 'Contoso', industry: 'retail' }
{ name: 'Contoso', industry: 'retail' }
{
  id: 'A-1',
  name: 'Contoso',
  revenue: 1500000,
  industry: 'retail',
  phone: '+380441234567'
} 1200000
{ revenue: 1500000, phone: '+380441234567' }
{}
{ retail: 1, it: 2 }
{ large: 1, small: 2 }
```
