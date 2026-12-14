Один тип `Contact` керує кількома помічниками. Типи `Getters`, `Rules`, `Errors` і `HandlerName` уже написано; реалізуйте функції так, щоб вони поводилися, як обіцяють типи:

- `makeGetters(obj)`: для кожного власного ключа метод `get<Key>` (перша літера велика), що повертає поточне значення цього ключа;
- `validate(value, rules)`: запускає кожне правило для його поля; правило, що повертає повідомлення, додає `"<field> <message>"` під цим полем. Поля без правила не перевіряються;
- `handlerName(event)`: `"create"` перетворюється на `"onCreate"`.

Помічнику `capitalize`, який ви, мабуть, напишете, знадобиться приведення типу: `Capitalize<S>` — це тип, і рядковий метод про нього не знає.

## Очікуваний результат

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
