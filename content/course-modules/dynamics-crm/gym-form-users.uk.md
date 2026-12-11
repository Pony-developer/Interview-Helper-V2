Скрипти спілкуються з людьми: питають, повідомляють і часом падають. Робіть це добре.

## Питаємо

```javascript
const result = await Xrm.Navigation.openConfirmDialog({ title: "Credit hold", text: "Stop all orders?" });
if (!result.confirmed) attribute.setValue(false);
```

Діалог не зупиняє код: чекайте відповіді через `await`. В емуляторі на діалоги відповідає налаштування, спочатку *OK*. Введіть у консолі `answer no`, щоб їх скасовувати.

`openAlertDialog` лише повідомляє. Не зловживайте обома: **сповіщення** (notification) нікого не перериває.

## Хто це?

```javascript
const user = Xrm.Utility.getGlobalContext().userSettings;
user.userId;      // "{5E200000-…}"
user.userName;
user.roles.forEach((role) => console.log(role.id, role.name));
```

Цього досить, щоб показати вкладку лише менеджерам. Два застереження:

- **Це не безпека.** Продавець однаково дістане дані через Web API, подання чи експорт. Для таємниць є безпека стовпців.
- **Назви змінюються.** Хтось перейменує роль — і скрипт зламається. У справжньому проєкті порівнюйте id, а краще перевіряйте щось, що від ролей не залежить.

## Створюємо записи

```javascript
await Xrm.WebApi.createRecord("task", {
  subject: "Check the payments",
  prioritycode: 2,
  "regardingobjectid_account_task@odata.bind": "/accounts(" + id + ")"
});
```

Назви ті самі, що й у Web API: числа для виборів, `@odata.bind` для lookup. Пам'ятайте, що новий запис ще не має id.

Але спитайте себе, чи *скрипт* тут доречний. Якщо завдання має створюватися й тоді, коли стовпець встановлює імпорт, це плагін.

## Падаємо

Виклики падають: немає прав, немає мережі, плагін відмовив. Без `catch` користувач бачить *Script Error*, з яким нічого не вдіє.

```javascript
try {
  const account = await Xrm.WebApi.retrieveRecord("account", id, "?$select=telephone1");
  …
} catch (error) {
  console.error(error.message);                                              // для вас
  formContext.ui.setFormNotification("The phone isn't available", "WARNING", "phone");  // для них
}
```

Ніколи не лишайте `catch` порожнім: мовчазну помилку найважче знайти.

## На співбесіді

- Попросіть підтвердження й скасуйте зміну на Cancel.
- Покажіть поле одній ролі. Чи це безпечно?
- Що має бути в `catch`?
