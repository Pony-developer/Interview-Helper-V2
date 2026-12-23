"Our products have different attributes, so we need MongoDB." Before you add a second database, check what the first one can do. The table `catalog` keeps the common columns as usual, and the attributes that differ from product to product live in a `jsonb` column `attrs`.

Write three queries:

1. **Laptops with at least 16 GB of memory**: `name` and `ram` (a number), the most memory first.
2. **Everything that comes in black**: `name`, in alphabetical order. The colours are a JSON array.
3. **How many products each colour has**: `color` and `products`, the most common first, equal ones by the name of the colour. A product without colours isn't counted.

Expected output:

```text
    name    | ram
------------+-----
 Laptop Pro |  32
 Laptop Air |  16
(2 rows)

     name
--------------
 Laptop Air
 Laptop Basic
 T-shirt
(3 rows)

 color  | products
--------+----------
 black  |        3
 silver |        2
 red    |        1
 white  |        1
(4 rows)
```

Hints: `->>` returns text, so convert it before you compare numbers. `@>` checks that a document contains another one and can use a GIN index. `jsonb_array_elements_text` turns an array into rows.
