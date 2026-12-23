import type { ModuleDef } from "../types";
import { L, lecture, q, quiz, tsPractice } from "./shared";

export const typescriptDynamicsModule: ModuleDef = {
  slug: "typescript-dynamics",
  title: L("TypeScript in Dynamics 365", "TypeScript у Dynamics 365"),
  slides: [
    lecture("xrm-form-scripts", L("Typed form scripts with @types/xrm", "Типізовані скрипти форм з @types/xrm")),
    lecture("pcf-controls", L("PCF controls in TypeScript", "PCF-контроли на TypeScript")),
    tsPractice({
      slug: "pcf-star-rating",
      title: L("Practice: A star rating control", "Практика: Контрол рейтингу зірками"),
      starter: `// Minimal stand-ins for the PCF typings (ComponentFramework.*), enough to run the control here.
interface Property<T> {
  raw: T | null;
}
interface Context<TInputs> {
  parameters: TInputs;
  mode: { isControlDisabled: boolean };
}
type Container = { text: string };
interface StandardControl<TInputs, TOutputs> {
  init(context: Context<TInputs>, notifyOutputChanged: () => void, state: Record<string, unknown>, container: Container): void;
  updateView(context: Context<TInputs>): void;
  getOutputs(): TOutputs;
  destroy(): void;
}

// What "npm run refreshTypes" would generate from the manifest.
interface IInputs {
  value: Property<number>;
  maxStars: Property<number>;
}
interface IOutputs {
  value?: number;
}

class StarRating implements StandardControl<IInputs, IOutputs> {
  init(context: Context<IInputs>, notifyOutputChanged: () => void, state: Record<string, unknown>, container: Container): void {}

  updateView(context: Context<IInputs>): void {}

  /** Called by the UI when the user clicks a star. */
  select(stars: number): void {}

  getOutputs(): IOutputs {
    return {};
  }

  destroy(): void {}
}

// The test harness: plays the part of the Dynamics 365 form.
const box: Container = { text: "" };
const context = (value: number | null, maxStars: number | null, disabled = false): Context<IInputs> => ({
  parameters: { value: { raw: value }, maxStars: { raw: maxStars } },
  mode: { isControlDisabled: disabled },
});
const control = new StarRating();
control.init(context(3, 5), () => console.log("notify ->", control.getOutputs()), {}, box);
control.updateView(context(3, 5));
console.log(box.text);
control.select(4);
console.log(box.text);
control.select(9);
console.log(box.text);
control.updateView(context(null, 3));
console.log(box.text, control.getOutputs());
control.updateView(context(2, null, true));
control.select(5);
console.log(box.text, control.getOutputs());
control.destroy();
console.log(JSON.stringify(box.text));
`,
      solution: `// Minimal stand-ins for the PCF typings (ComponentFramework.*), enough to run the control here.
interface Property<T> {
  raw: T | null;
}
interface Context<TInputs> {
  parameters: TInputs;
  mode: { isControlDisabled: boolean };
}
type Container = { text: string };
interface StandardControl<TInputs, TOutputs> {
  init(context: Context<TInputs>, notifyOutputChanged: () => void, state: Record<string, unknown>, container: Container): void;
  updateView(context: Context<TInputs>): void;
  getOutputs(): TOutputs;
  destroy(): void;
}

// What "npm run refreshTypes" would generate from the manifest.
interface IInputs {
  value: Property<number>;
  maxStars: Property<number>;
}
interface IOutputs {
  value?: number;
}

class StarRating implements StandardControl<IInputs, IOutputs> {
  private container!: Container;
  private notifyOutputChanged!: () => void;
  private value: number | null = null;
  private maxStars = 5;
  private disabled = false;

  init(context: Context<IInputs>, notifyOutputChanged: () => void, state: Record<string, unknown>, container: Container): void {
    this.container = container;
    this.notifyOutputChanged = notifyOutputChanged;
  }

  updateView(context: Context<IInputs>): void {
    this.maxStars = context.parameters.maxStars.raw ?? 5;
    this.value = context.parameters.value.raw;
    this.disabled = context.mode.isControlDisabled;
    this.render();
  }

  /** Called by the UI when the user clicks a star. */
  select(stars: number): void {
    if (this.disabled) return;
    this.value = Math.min(Math.max(Math.round(stars), 1), this.maxStars);
    this.render();
    this.notifyOutputChanged();
  }

  getOutputs(): IOutputs {
    return { value: this.value ?? undefined };
  }

  destroy(): void {
    this.container.text = "";
  }

  private render(): void {
    const filled = this.value ?? 0;
    const stars = "★".repeat(filled) + "☆".repeat(this.maxStars - filled);
    const note = this.value === null ? " (not rated)" : this.disabled ? " (read-only)" : "";
    this.container.text = stars + note;
  }
}

// The test harness: plays the part of the Dynamics 365 form.
const box: Container = { text: "" };
const context = (value: number | null, maxStars: number | null, disabled = false): Context<IInputs> => ({
  parameters: { value: { raw: value }, maxStars: { raw: maxStars } },
  mode: { isControlDisabled: disabled },
});
const control = new StarRating();
control.init(context(3, 5), () => console.log("notify ->", control.getOutputs()), {}, box);
control.updateView(context(3, 5));
console.log(box.text);
control.select(4);
console.log(box.text);
control.select(9);
console.log(box.text);
control.updateView(context(null, 3));
console.log(box.text, control.getOutputs());
control.updateView(context(2, null, true));
control.select(5);
console.log(box.text, control.getOutputs());
control.destroy();
console.log(JSON.stringify(box.text));
`,
      expectedOutput: "★★★☆☆\nnotify -> { value: 4 }\n★★★★☆\nnotify -> { value: 5 }\n★★★★★\n☆☆☆ (not rated) { value: undefined }\n★★☆☆☆ (read-only) { value: 2 }\n\"\"\n",
    }),
    quiz("dynamics-ts-quiz", L("Quiz: TypeScript in Dynamics 365", "Квіз: TypeScript у Dynamics 365"), [
      q(
        "types-xrm",
        L("Which package gives you types for `Xrm` and the form context?", "Який пакет дає типи для `Xrm` і контексту форми?"),
        [
          L("`@types/xrm`", "`@types/xrm`"),
          L("`@microsoft/dynamics`", "`@microsoft/dynamics`"),
          L("`typescript-xrm-runtime`", "`typescript-xrm-runtime`"),
          L("They are built into TypeScript", "Вони вбудовані в TypeScript"),
        ],
        "a",
      ),
      q(
        "web-resource-output",
        L("What does Dynamics 365 load as a form script web resource?", "Що Dynamics 365 завантажує як веб-ресурс скрипту форми?"),
        [
          L("The `.ts` file, compiled by the platform", "Файл `.ts`, який компілює платформа"),
          L("A JavaScript file made by your build", "JavaScript-файл із вашого збирання"),
          L("A `.d.ts` file", "Файл `.d.ts`"),
          L("A NuGet package", "NuGet-пакет"),
        ],
        "b",
        L("A JavaScript file produced by your build, exposing the handler functions", "JavaScript-файл, створений вашим збиранням, що відкриває функції-обробники"),
      ),
      q(
        "get-attribute-null",
        L("Why check the result of `formContext.getAttribute(\"revenue\")` before using it?", "Навіщо перевіряти результат `formContext.getAttribute(\"revenue\")` перед використанням?"),
        [
          L("It always returns a promise", "Він завжди повертає проміс"),
          L("The column may not be there", "Стовпця може не бути на формі"),
          L("Attributes are read-only", "Атрибути доступні лише для читання"),
          L("It isn't necessary", "Це не потрібно"),
        ],
        "b",
        L("The column may not be on the form, and then the call returns null", "Стовпця може не бути на формі, і тоді виклик поверне null"),
      ),
      q(
        "pcf-lifecycle",
        L("Which PCF method is called whenever the bound value or the form context changes?", "Який метод PCF викликається щоразу, коли змінюється прив'язане значення чи контекст форми?"),
        [
          L("`init`", "`init`"),
          L("`updateView`", "`updateView`"),
          L("`getOutputs`", "`getOutputs`"),
          L("`destroy`", "`destroy`"),
        ],
        "b",
      ),
      q(
        "notify",
        L("How does a PCF control tell the form that its value changed?", "Як PCF-контрол повідомляє формі, що його значення змінилося?"),
        [
          L("It writes to the attribute directly", "Записує в атрибут напряму"),
          L("It calls `notifyOutputChanged()`", "Викликає `notifyOutputChanged()`"),
          L("It dispatches a DOM event", "Надсилає DOM-подію"),
          L("It returns the value from `updateView`", "Повертає значення з `updateView`"),
        ],
        "b",
        L("It calls `notifyOutputChanged()`; the framework then calls `getOutputs()`", "Викликає `notifyOutputChanged()`; далі фреймворк викликає `getOutputs()`"),
      ),
      q(
        "manifest-types",
        L("Where do the `IInputs` and `IOutputs` types of a PCF control come from?", "Звідки беруться типи `IInputs` і `IOutputs` PCF-контрола?"),
        [
          L("You write them by hand in index.ts", "Ви пишете їх вручну в index.ts"),
          L("They are generated from ControlManifest.Input.xml", "Їх генерують із ControlManifest.Input.xml"),
          L("From `@types/xrm`", "З `@types/xrm`"),
          L("From the Dataverse Web API at run time", "З Web API Dataverse під час виконання"),
        ],
        "b",
      ),
    ]),
  ],
};
