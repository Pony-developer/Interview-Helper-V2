The **Power Apps component framework** (PCF) lets you replace a column or a grid on a form with your own control: a star rating, a map, a slider, a custom grid. A PCF control is a TypeScript project from the first command.

## Creating a control

```bash
pac pcf init --namespace Contoso --name StarRating --template field --run-npm-install
```

`--template field` binds the control to one column; `--template dataset` binds it to a view or subgrid. Add `--framework react` for a React-based (virtual) control. The command creates:

| File | What it is |
| --- | --- |
| `StarRating/ControlManifest.Input.xml` | the manifest: properties, their types, resources |
| `StarRating/index.ts` | the control class |
| `StarRating/generated/ManifestTypes.d.ts` | `IInputs` and `IOutputs`, generated from the manifest |
| `package.json`, `tsconfig.json`, `pcfconfig.json` | the build (pcf-scripts) |

## The manifest drives the types

```xml
<property name="value" display-name-key="Rating" of-type="Whole.None" usage="bound" required="true" />
<property name="maxStars" display-name-key="Max stars" of-type="Whole.None" usage="input" required="false" />
```

After editing the manifest, run `npm run refreshTypes` (a build also does it) and `ManifestTypes.d.ts` gets:

```ts
export interface IInputs {
  value: ComponentFramework.PropertyTypes.WholeNumberProperty;
  maxStars: ComponentFramework.PropertyTypes.WholeNumberProperty;
}
export interface IOutputs {
  value?: number;
}
```

Rename a property in the manifest and every place in `index.ts` that uses the old name stops compiling.

## The lifecycle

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

| Method | When it runs |
| --- | --- |
| `init` | once, when the control is created: keep the container and the callback |
| `updateView` | on every change: the bound value, form state, size, read-only mode |
| `getOutputs` | after you call `notifyOutputChanged()`: return the new value for the form |
| `destroy` | when the control is removed: clean up |

The data flows in one direction: the platform pushes values in through `updateView`; your control asks to push values out by calling `notifyOutputChanged()`. Don't write to the column directly.

`raw` is `null` when the column is empty: `strictNullChecks` makes you handle the empty state, which is exactly the case manual testing tends to miss.

## Build, test, ship

```bash
npm start watch                                 # the test harness in the browser
npm run build
pac pcf push --publisher-prefix contoso         # quick deploy to a dev environment
```

For real releases, add the control to a solution project (`pac solution init`, `pac solution add-reference`) and build it into a managed solution in the pipeline.

## React (virtual) controls

With `--framework react`, the class implements `ComponentFramework.ReactControl<IInputs, IOutputs>` and `updateView` **returns a React element** instead of drawing into a container. The platform provides React and Fluent UI, so the bundle stays small. The typing ideas are the same: props are typed from `IInputs`, and events call `notifyOutputChanged`.
