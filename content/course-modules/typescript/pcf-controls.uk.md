**Power Apps component framework** (PCF) дає змогу замінити стовпець чи сітку на формі власним контролом: рейтингом зірками, мапою, повзунком, власною сіткою. PCF-контрол — це проєкт на TypeScript від першої ж команди.

## Створення контрола

```bash
pac pcf init --namespace Contoso --name StarRating --template field --run-npm-install
```

`--template field` прив'язує контрол до одного стовпця, `--template dataset` — до подання чи підсітки. Додайте `--framework react` для контрола на React (віртуального). Команда створює:

| Файл | Що це |
| --- | --- |
| `StarRating/ControlManifest.Input.xml` | маніфест: властивості, їхні типи, ресурси |
| `StarRating/index.ts` | клас контрола |
| `StarRating/generated/ManifestTypes.d.ts` | `IInputs` і `IOutputs`, згенеровані з маніфесту |
| `package.json`, `tsconfig.json`, `pcfconfig.json` | збирання (pcf-scripts) |

## Маніфест керує типами

```xml
<property name="value" display-name-key="Rating" of-type="Whole.None" usage="bound" required="true" />
<property name="maxStars" display-name-key="Max stars" of-type="Whole.None" usage="input" required="false" />
```

Після зміни маніфесту запустіть `npm run refreshTypes` (збирання теж це робить), і `ManifestTypes.d.ts` отримає:

```ts
export interface IInputs {
  value: ComponentFramework.PropertyTypes.WholeNumberProperty;
  maxStars: ComponentFramework.PropertyTypes.WholeNumberProperty;
}
export interface IOutputs {
  value?: number;
}
```

Перейменуйте властивість у маніфесті, і кожне місце в `index.ts`, що використовує стару назву, перестане компілюватися.

## Життєвий цикл

```ts
import { IInputs, IOutputs } from "./generated/ManifestTypes";

export class StarRating implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private container!: HTMLDivElement;
  private notifyOutputChanged!: () => void;
  private value: number | null = null;

  init(
    context: ComponentFramework.Context<IInputs>,
    notifyOutputChanged: () => void,
    state: ComponentFramework.Dictionary,
    container: HTMLDivElement,
  ): void {
    this.container = container;
    this.notifyOutputChanged = notifyOutputChanged;
  }

  updateView(context: ComponentFramework.Context<IInputs>): void {
    this.value = context.parameters.value.raw;      // number | null
    const disabled = context.mode.isControlDisabled;
    // render into this.container
  }

  getOutputs(): IOutputs {
    return { value: this.value ?? undefined };
  }

  destroy(): void {
    // remove event listeners, unmount React, cancel timers
  }
}
```

| Метод | Коли виконується |
| --- | --- |
| `init` | один раз, коли контрол створюють: збережіть контейнер і колбек |
| `updateView` | на кожну зміну: прив'язане значення, стан форми, розмір, режим лише для читання |
| `getOutputs` | після того, як ви викликали `notifyOutputChanged()`: поверніть нове значення для форми |
| `destroy` | коли контрол вилучають: приберіть за собою |

Дані рухаються в одному напрямку: платформа передає значення всередину через `updateView`, а ваш контрол просить передати значення назовні, викликаючи `notifyOutputChanged()`. Не пишіть у стовпець напряму.

`raw` дорівнює `null`, коли стовпець порожній: `strictNullChecks` змушує обробити порожній стан, саме той випадок, який часто пропускають під час ручного тестування.

## Збирання, тестування, постачання

```bash
npm start watch                                 # the test harness in the browser
npm run build
pac pcf push --publisher-prefix contoso         # quick deploy to a dev environment
```

Для справжніх релізів додайте контрол до проєкту рішення (`pac solution init`, `pac solution add-reference`) і збирайте з нього кероване рішення в конвеєрі.

## Контроли на React (віртуальні)

З `--framework react` клас реалізує `ComponentFramework.ReactControl<IInputs, IOutputs>`, а `updateView` **повертає React-елемент** замість малювання в контейнер. React і Fluent UI надає платформа, тож бандл лишається малим. Ідеї типізації ті самі: пропси типізовано з `IInputs`, а події викликають `notifyOutputChanged`.
