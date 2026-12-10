## Map: a dictionary with any keys

```js
const stock = new Map([["tea", 5], ["coffee", 0]]);
stock.set("cocoa", 3);
console.log(stock.get("tea"), stock.has("milk"), stock.size); // 5 false 3
for (const [name, n] of stock) console.log(name, n);
```

| | Object | Map |
| --- | --- | --- |
| Keys | strings and symbols | anything, including objects |
| Order | integers first | always insertion order |
| Size | `Object.keys(o).length` | `map.size` |
| Inherited keys | yes (`toString`…) | none |
| Frequent add/delete | slower | faster |
| JSON | directly | via `Object.fromEntries(map)` |

Use an object for a **record** with known fields (`user.name`), and a `Map` for a **dictionary** whose keys appear at run time. With an object, a user-supplied key such as `"__proto__"` is a security hole; with a `Map` it is just a key.

## Set: unique values

```js
const seen = new Set([1, 2, 2, 3]);
console.log(seen.size, seen.has(2));   // 3 true
console.log([...new Set("hello")].join("")); // helo
const a = new Set([1, 2]), b = new Set([2, 3]);
console.log([...a].filter((x) => b.has(x))); // [ 2 ]
```

`set.has` takes constant time, while `array.includes` scans the array. In a loop over ten thousand elements that is the difference between instant and noticeable. New engines also have `a.union(b)`, `a.intersection(b)` and `a.difference(b)`.

Both collections compare keys like `===`, except that `NaN` equals itself.

## WeakMap and WeakSet

Keys must be objects, and they are held **weakly**: when nothing else refers to the object, the entry disappears and the memory is freed.

```js
const cache = new WeakMap();
function areaOf(shape) {
  if (!cache.has(shape)) cache.set(shape, shape.w * shape.h);
  return cache.get(shape);
}
console.log(areaOf({ w: 2, h: 3 })); // 6
```

Typical uses: caching results per object, private data, data attached to DOM nodes. Because entries can vanish at any moment, there is no `size` and no way to loop.
