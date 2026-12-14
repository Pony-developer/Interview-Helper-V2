One `Contact` type drives several helpers. The types `Getters`, `Rules`, `Errors` and `HandlerName` are already written; implement the functions so they behave the way the types promise:

- `makeGetters(obj)`: for every own key, a method `get<Key>` (first letter capitalised) that returns the current value of that key;
- `validate(value, rules)`: runs each rule on its field; a rule that returns a message adds `"<field> <message>"` under that field. Fields without a rule are not checked;
- `handlerName(event)`: `"create"` becomes `"onCreate"`.

The helper `capitalize` you'll probably write needs a cast: `Capitalize<S>` is a type, the string method doesn't know about it.

## Expected output

```text
[ 'getFirstName', 'getLastName', 'getEmail', 'getAge' ]
Ann 34
{}
{
  firstName: 'firstName is required',
  email: 'email is not an email',
  age: 'age must be 18 or older'
}
[ 'onCreate', 'onUpdate', 'onDelete' ]
```
