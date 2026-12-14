Скрипти форм — це JavaScript-веб-ресурси, що виконуються на формах Dynamics 365. Якщо писати їх на TypeScript, ви отримуєте автодоповнення для всього Client API, а класичні помилки ловляться ще до імпорту рішення: одруківка в назві методу, забута перевірка на `null`, число там, де очікують lookup.

## Налаштування

```bash
npm init -y
npm i -D typescript @types/xrm esbuild
npx tsc --init
```

`@types/xrm` описує глобальний об'єкт `Xrm` і його простори імен: `Xrm.Events`, `Xrm.FormContext`, `Xrm.Attributes`, `Xrm.Controls`, `Xrm.WebApi`, `Xrm.Navigation`.

## Типізований обробник OnLoad

```ts
// src/account.ts
export function onLoad(executionContext: Xrm.Events.EventContext): void {
  const formContext = executionContext.getFormContext();

  const name = formContext.getAttribute<Xrm.Attributes.StringAttribute>("name");
  const revenue = formContext.getAttribute<Xrm.Attributes.NumberAttribute>("revenue");
  if (!name || !revenue) return; // the column isn't on this form

  name.addOnChange(onNameChange);
  if ((revenue.getValue() ?? 0) > 1_000_000) {
    formContext.ui.setFormNotification("Key account", "INFO", "key-account");
  }
}

function onNameChange(executionContext: Xrm.Events.EventContext): void {
  const formContext = executionContext.getFormContext();
  const name = formContext.getAttribute<Xrm.Attributes.StringAttribute>("name");
  name?.setValue(name.getValue()?.trim() ?? null);
}
```

- Аргумент типу в `getAttribute` обирає потрібний тип атрибута: `StringAttribute`, `NumberAttribute`, `OptionSetAttribute`, `LookupAttribute`, `DateAttribute`, `BooleanAttribute`.
- `getValue()` може повернути `null` для порожнього стовпця; типи змушують це обробити.
- Під час виконання `getAttribute` повертає `null`, коли стовпця немає на формі, тож перевіряйте це, хоч би що казали типи.

## Типізація назв власних стовпців

Рядкові назви — слабке місце: `"revnue"` компілюється. Тримайте їх в одному місці:

```ts
const Account = {
  name: "name",
  revenue: "revenue",
  industry: "industrycode",
} as const;

const revenue = formContext.getAttribute<Xrm.Attributes.NumberAttribute>(Account.revenue);
```

Інструменти спільноти (наприклад, XrmDefinitelyTyped) ідуть далі й генерують типи для кожної таблиці та форми вашого середовища.

## Виклики Web API

```ts
type AccountRow = { name: string; revenue: number | null };

const id = formContext.data.entity.getId().replace(/[{}]/g, "");
const row = (await Xrm.WebApi.retrieveRecord("account", id, "?$select=name,revenue")) as AccountRow;
```

Web API повертає нетипізовані дані. Приведення типу документує, на що ви очікуєте; якщо помилка дорого коштуватиме, перевіряйте дані.

## Від модулів до веб-ресурсу

Платформа завантажує один JavaScript-файл і викликає функцію, яку ви вказали у властивостях форми, наприклад `Contoso.Account.onLoad`. Зберіть свої модулі в один файл, що відкриває глобальну змінну:

```bash
npx esbuild src/account.ts --bundle --format=iife --global-name=Contoso.Account --outfile=dist/contoso_account.js
```

Завантажте `dist/contoso_account.js` як веб-ресурс, зареєструйте `Contoso.Account.onLoad` як обробник OnLoad і позначте **Pass execution context as first parameter**.

Старші проєкти замість збирача використовують `namespace Contoso.Account { export function onLoad(...) {} }`. Це працює, але модулі зі збирачем дають змогу ділитися кодом, писати модульні тести й імпортувати npm-пакети.

## Тестування

Оскільки обробники приймають `EventContext`, їх можна покрити модульними тестами з фіктивним контекстом у Vitest чи Jest, без браузера й середовища, так само як ви протестуєте PCF-контрол у практиці.
