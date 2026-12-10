In an Update plug-in, the **Target** contains the columns the client sent, and a form often sends values that didn't really change. Write a `ChangeDetector` that compares the Target with the **PreImage** (the snapshot of the record before the save, a Memento) and builds the record as it will be after the save.

The program has a stand-in for the SDK types: `Entity` with `Attributes`, `Contains` and `GetAttributeValue<T>`, and the value types `Money`, `OptionSetValue` and `EntityReference`, which, as in the real SDK, override `Equals` to compare values. Don't change them or `Main`.

1. **`RealChanges(target, preImage)`** returns the names of the Target's attributes whose value differs from the pre-image, **sorted alphabetically** (`StringComparer.Ordinal`). Rules:
   - an attribute missing from the pre-image counts as `null` (a pre-image doesn't contain empty columns);
   - an empty string counts as `null` (Dataverse stores `""` as null);
   - compare values with `object.Equals(a, b)`.
2. **`Merge(preImage, target)`** returns a **new** `Entity` with all the pre-image's attributes and the Target's values on top, a `null` in the Target included. It must not change `preImage`.

`Main` then applies a rule that needs the whole record: a raised credit limit over 6,000 needs approval, unless the customer is Gold.

Expected output:

```text
The form saved without edits:
  changed: nothing
  needs approval: no
Credit limit raised:
  changed: creditlimit
  needs approval: yes
An empty description sent:
  changed: nothing
  needs approval: no
A description written:
  changed: description
  needs approval: no
New contact, Gold customer:
  changed: customertypecode, primarycontactid
  needs approval: no
Employees cleared, limit raised:
  changed: creditlimit, numberofemployees
  needs approval: yes
Pre-image untouched: yes, credit limit 5000
```

The trap: `Attributes` holds `object` values, and `==` on two `object`s compares **references**. Two boxed `50`s, or two `new Money(5000m)`, are different objects, so `==` would report every column as changed. `object.Equals` calls the type's own `Equals`, which compares values.

"Credit limit raised" shows why `Merge` matters: the Target has no `customertypecode`, so the rule can only tell that this isn't a Gold customer by looking at the pre-image.

Hint: loop over `target.Attributes`, get the old value with `preImage.Attributes.TryGetValue(name, out before)` (it leaves `before` null when the name is missing), and turn `""` into `null` with a small helper before comparing.
