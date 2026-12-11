Скриптам часто потрібні дані, яких немає на формі. Тоді вони питають сервер, і відповідь приходить **згодом**.

## Запит до сервера

```javascript
onLoad: async function (executionContext) {
  const formContext = executionContext.getFormContext();
  const id = formContext.data.entity.getId().replace(/[{}]/g, "");
  if (!id) return;   // у нового запису ще немає id

  const result = await Xrm.WebApi.retrieveMultipleRecords(
    "contact",
    "?$select=fullname&$filter=_parentcustomerid_value eq " + id
  );
  console.log(result.entities.length);
}
```

- Візьміть `formContext` **до** першого `await`.
- `getId()` повертає id у дужках і великими літерами або порожній рядок для нового запису.
- Запит — звичайний OData, як у Web API: `_parentcustomerid_value`, числа для виборів.
- `retrieveRecord(table, id, "?$select=…")` читає один запис.
- Невдалий виклик відхиляє проміс. Огорніть його в `try … catch` і повідомте користувача.

## Пастка OnSave

Це **не** зупинить збереження:

```javascript
onSave: async function (executionContext) {
  const r = await Xrm.WebApi.retrieveRecord(…);
  if (r.creditonhold) executionContext.getEventArgs().preventDefault();   // запізно!
}
```

На першому `await` обробник повертається, і форма зберігається далі. Або перевіряйте в OnChange і запам'ятовуйте результат, або лишіть перевірку плагіну. (Справжні середовища вміють чекати на асинхронні обробники OnSave, але це треба ввімкнути для застосунку.)

## Lookup-поля

Встановити — масивом, очистити — `null`:

```javascript
formContext.getAttribute("parentcontactid").setValue([{ id, name, entityType: "contact" }]);
```

Обмежити варіанти:

```javascript
const control = formContext.getControl("parentcontactid");
control.addPreSearch(function () {
  control.addCustomFilter('<filter><condition attribute="address1_city" operator="eq" value="Kyiv" /></filter>', "contact");
});
```

Функція виконується щоразу, коли користувач відкриває lookup, тож бачить поточні значення форми. Додавайте її один раз, в OnLoad.

## Варіанти вибору

```javascript
const control = formContext.getControl("leadqualitycode");
control.clearOptions();
formContext.getAttribute("leadqualitycode").getOptions().forEach((o) => {
  if (o.value !== 3) control.addOption(o);
});
```

Атрибут завжди знає всі варіанти, а контрол показує ті, що ви лишили. Якщо починати з `clearOptions()`, варіант не додасться двічі.

## Зручність — не безпека

Скрипти форм виконуються лише на формах. Імпорт, потоки, Web API та інші застосунки їх не бачать. Скриптами *допомагайте користувачу*, а кожне правило, що **має** виконуватися, повторіть у плагіні або бізнес-правилі з областю Entity.

## На співбесіді

- Покажіть асинхронний виклик в OnLoad з випадком нового запису.
- Поясніть, чому `preventDefault` після `await` запізнюється.
- Відфільтруйте lookup за іншим полем.
- Скажіть, які правила не можуть жити у скрипті форми.
