Простори імен не дають вашим скриптам конфліктувати. Наступні практики вирішують, чи працюватимуть вони й далі на різних формах, після релізів і в повільних мережах. Більшість із них — знайомі патерни, застосовані до Client API.

## formContext, а не Xrm.Page: передавайте залежність

`Xrm.Page` **застарілий**. Він посилається на «ту саму» форму, якої не існує, коли скрипт працює у формі швидкого створення, в основній формі всередині діалогу чи в редагованій сітці. Натомість під час реєстрації обробника ввімкніть **«Pass execution context as first parameter»** і беріть форму з контексту:

```js
function onLoad(executionContext) {
    var formContext = executionContext.getFormContext();
    setDefaults(formContext);          // допоміжні функції отримують formContext параметром
}
```

Це звичайне **впровадження залежностей**: допоміжні функції отримують `formContext` від того, хто їх викликає, а не тягнуться по глобальну змінну. Бонус: допоміжну функцію можна покрити юніт-тестом, передавши підроблений об'єкт `formContext`.

## Події в коді: Observer

Форма — джерело подій: OnLoad, OnSave, OnChange стовпця, TabStateChange вкладки. Обробники можна реєструвати в конструкторі форми, але багато команд реєструють там лише `onLoad`, а **на решту підписуються в коді**:

```js
function onLoad(executionContext) {
    var formContext = executionContext.getFormContext();
    formContext.getAttribute("customertypecode").addOnChange(onCustomerTypeChange);
    formContext.data.entity.addOnSave(onSave);
}
```

Усе зв'язування в одному файлі під контролем версій, а не розкидане по XML форми. Дві деталі, які люблять на співбесідах:

- `setValue()` **не викликає OnChange**. Якщо інші обробники мають зреагувати, після нього викличте `attribute.fireOnChange()`.
- Подвійна підписка означає, що обробник виконається двічі: підписуйтеся лише в `onLoad` або спершу викличте `removeOnChange`.

## Обережний доступ: поля може не бути на цій формі

Таблиця може мати кілька форм, і стовпець може бути на одній формі, але не на іншій. `formContext.getControl("creditlimit")` повертає **null**, коли елемента керування немає на формі. Перевірте це один раз у маленькій допоміжній функції, а не всюди:

```js
function setVisible(formContext, name, visible) {
    var control = formContext.getControl(name);
    if (control) control.setVisible(visible);
}
```

## Асинхронні виклики: Promise, ніколи не синхронний XHR

`Xrm.WebApi` повертає **Promise**. Синхронний `XMLHttpRequest` заморожує браузер і не підтримується в Unified Interface:

```js
async function onCustomerChange(executionContext) {
    var formContext = executionContext.getFormContext();
    var customer = formContext.getAttribute("parentaccountid").getValue();
    if (!customer) return;
    try {
        var account = await Xrm.WebApi.retrieveRecord("account", customer[0].id, "?$select=creditlimit");
        formContext.getAttribute("new_creditlimit").setValue(account.creditlimit);
    } catch (e) {
        Xrm.Navigation.openErrorDialog({ message: e.message });
    }
}
```

Зверніть увагу на `$select`: просіть лише потрібні стовпці. Обробники OnLoad і OnSave можуть повертати Promise, коли застосунок дозволяє асинхронні обробники, і платформа чекає на нього обмежений час; щоб скасувати збереження, викличте `executionContext.getEventArgs().preventDefault()`.

## Фасад над Xrm.WebApi

Обгорніть виклики Web API в `Contoso.Common.Api` (**Facade**): одне місце для побудови `$select`, діалогів помилок, логування й повторів і один об'єкт, який у тестах замінюють підробкою.

```js
Contoso.Common.Api = (function () {
    function retrieve(table, id, columns) {
        return Xrm.WebApi.retrieveRecord(table, id, "?$select=" + columns.join(","))
            .catch(function (e) { console.error(table, id, e); throw e; });
    }
    return { retrieve: retrieve };
})();
```

## Панель команд: правила ввімкнення та дії

Кнопки панелі команд (стрічки) теж викликають ваші функції з простору імен: `Contoso.Account.Ribbon.approve` як дію, `Contoso.Account.Ribbon.canApprove` як власне правило ввімкнення. Передавайте параметр **PrimaryControl** — це `formContext` (або елемент сітки на списку), тож той самий стиль передавання залежностей працює й тут. Тримайте правила ввімкнення швидкими: вони виконуються часто, тож уникайте виклику Web API в кожному або кешуйте його результат.

## Що взагалі має бути на клієнті

Скрипти форм покращують **досвід користувача**: показати, сховати, заповнити за замовчуванням, попередити заздалегідь. Вони не виконуються під час імпорту, через Web API, у Power Automate чи під час офлайн-синхронізації на мобільному. Правило, що має виконуватися **завжди** (кредитний ліміт не може бути від'ємним, погоджене замовлення не можна змінити), живе на сервері, у плагіні чи Custom API. Перевірки на клієнті — зручність зверху, а не єдиний захист.

## Запам'ятайте

`formContext`, переданий параметром (DI), події, на які підписуються в коді (Observer), допоміжні функції, безпечні до null, Promise з `$select`, один фасад над Web API, а справжні правила — на сервері. Так виглядає чистий скрипт форми Dynamics.
