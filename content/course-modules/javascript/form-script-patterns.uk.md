Цей модуль поєднує курс зі шляхом Dynamics CRM. Сам Client API платформи докладно описано в курсі *Розробка для Dynamics CRM*; тут ми дивимося на скрипти форм як на JavaScript: структура, `this`, проміси й помилки. Практики вживають невеликі підробки API, тож виконуються просто тут.

## Контекст приходить параметром

Форма викликає вашу функцію й передає їй **контекст виконання**. Беріть усе з нього, а не із глобального `Xrm.Page`, який застарів:

```js
function onLoad(executionContext) {
  const form = executionContext.getFormContext();
  const name = form.getAttribute("name").getValue();
  form.getControl("name").setDisabled(name === "Locked");
}
```

Зважайте на налаштування обробника «Pass execution context as first parameter»: без нього функція нічого не отримає.

## Простір імен замість глобальних функцій

Усі веб-ресурси форми ділять одну глобальну область. Два файли з `function onLoad` мовчки перезаписують один одного. Тримайте код в одному об'єкті з назвою компанії та таблиці:

```js
var Contoso = Contoso || {};
Contoso.Account = {
  onLoad(ctx) { /* ... */ },
  onNameChange(ctx) { /* ... */ },
};
```

Тоді обробник реєструють як `Contoso.Account.onLoad`. Усередині звертайтеся до об'єкта за назвою, а не через `this`: платформа викликає функцію без її об'єкта, і `this` губиться (згадайте модуль про `this`).

## Асинхронна робота

Методи `Xrm.WebApi` повертають **проміси**:

```js
async function onLoad(ctx) {
  const form = ctx.getFormContext();
  const parent = form.getAttribute("parentaccountid").getValue();  // a lookup: an array
  if (!parent) return;
  const id = parent[0].id.replace(/[{}]/g, "");
  const account = await Xrm.WebApi.retrieveRecord("account", id, "?$select=creditlimit");
  form.getAttribute("creditlimit").setValue(account.creditlimit);
}
```

Що варто пам'ятати:

- Значення **lookup** — масив `{ id, name, entityType }` або `null`. Id можуть приходити у фігурних дужках.
- Обробники OnLoad і OnSave можуть повертати проміс, якщо в налаштуваннях застосунку ввімкнено асинхронні обробники; тоді платформа чекає на нього до 10 секунд.
- Незалежні запити запускайте разом: `Promise.all`.
- Помилка в обробнику показує негарне вікно. Ловіть її й показуйте щось людське через `form.ui.setFormNotification(text, "ERROR", id)`.

## Скасування збереження

```js
function onSave(ctx) {
  const form = ctx.getFormContext();
  if (form.getAttribute("discount").getValue() > 50) {
    ctx.getEventArgs().preventDefault();  // the record isn't saved
    form.ui.setFormNotification("A discount over 50% needs approval", "ERROR", "discount");
  }
}
```

## Тестуйте без платформи

Тримайте логіку в чистих функціях, які приймають значення й повертають рішення. Обробник лише читає з форми, викликає функцію й записує назад. Чисті функції перевіряються за секунду, зовсім без CRM: саме це роблять практики.
