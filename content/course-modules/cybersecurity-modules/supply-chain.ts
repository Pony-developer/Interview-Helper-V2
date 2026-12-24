import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const PACKAGE_CASES = `
const policy = {
  now: Date.parse("2026-12-01T00:00:00Z"),
  registry: "https://registry.npmjs.org/",
  minAgeDays: 7,
  allowScripts: ["esbuild"],
  knownBad: ["grid-tools@4.2.1", "color-utils@1.9.3"],
  urgent: ["date-kit@3.0.5"],
};
const pkg = (name, version, published, changes = {}) => ({
  name,
  version,
  published: published + "T00:00:00Z",
  resolved: policy.registry + name + "/-/" + name + "-" + version + ".tgz",
  integrity: "sha512-" + name,
  installScript: false,
  ...changes,
});

const lockFile = [
  pkg("react", "19.2.0", "2026-06-10"),
  pkg("grid-tools", "4.2.1", "2026-11-30", { installScript: true }),
  pkg("esbuild", "0.30.1", "2026-10-02", { installScript: true }),
  pkg("map-widget", "2.0.0", "2026-08-15", { resolved: "https://cdn.map-widget.example/map-widget-2.0.0.tgz" }),
  pkg("form-kit", "5.1.0", "2026-11-28"),
  pkg("old-chart", "1.0.4", "2019-03-01", { integrity: "sha1-old-chart" }),
  pkg("pdf-maker", "7.3.0", "2026-09-20", { installScript: true }),
  pkg("date-kit", "3.0.5", "2026-11-30"),
  pkg("csv-lite", "1.4.0", "2026-11-24"),
  pkg("evil-mirror", "1.0.0", "2026-01-05", { resolved: "https://registry.npmjs.org.evil.example/evil-mirror-1.0.0.tgz" }),
];

for (const line of gate(lockFile, policy)) console.log(line);
console.log(gate([pkg("react", "19.2.0", "2026-06-10")], policy).at(-1));
`;

export const supplyChainModule: ModuleDef = {
  slug: "sec-supply-chain",
  title: L("Supply chain and secure deployment", "Ланцюг постачання й безпечне розгортання"),
  slides: [
    lecture("supply-chain-attacks", L("Supply chain attacks: packages, actions, vendors and tools", "Атаки на ланцюг постачання: пакети, дії, постачальники та інструменти")),
    lecture("secure-alm", L("A pipeline that an attacker can't use", "Конвеєр, яким не скористається зловмисник")),
    jsPractice({
      slug: "package-gate",
      title: L("Practice: A package gate for the build", "Практика: Контроль пакетів перед збіркою"),
      starter: `function gate(packages, policy) {
  // your code: one line per package, then the "Build: …" line
  return packages.map((p) => p.name + "@" + p.version + ": OK");
}
` + PACKAGE_CASES,
      solution: `const DAY = 24 * 60 * 60 * 1000;

function verdict(p, policy) {
  const id = p.name + "@" + p.version;
  if (policy.knownBad.includes(id)) return "blocked: known malicious version";
  if (!p.resolved.startsWith(policy.registry)) return "blocked: comes from " + new URL(p.resolved).host;
  if (!p.integrity || !p.integrity.startsWith("sha512-")) return "blocked: no sha512 integrity";
  if (p.installScript && !policy.allowScripts.includes(p.name)) return "blocked: install script";
  const age = Math.floor((policy.now - Date.parse(p.published)) / DAY);
  if (age < policy.minAgeDays && !policy.urgent.includes(id)) return "wait: " + (policy.minAgeDays - age) + " more day(s)";
  return "OK";
}

function gate(packages, policy) {
  const results = packages.map((p) => ({ id: p.name + "@" + p.version, text: verdict(p, policy) }));
  const blocked = results.filter((r) => r.text.startsWith("blocked")).length;
  const waiting = results.filter((r) => r.text.startsWith("wait")).length;
  const lines = results.map((r) => r.id + ": " + r.text);
  lines.push(blocked + waiting === 0 ? "Build: allowed" : "Build: stopped (" + blocked + " blocked, " + waiting + " waiting)");
  return lines;
}
` + PACKAGE_CASES,
      expectedOutput: "react@19.2.0: OK\ngrid-tools@4.2.1: blocked: known malicious version\nesbuild@0.30.1: OK\nmap-widget@2.0.0: blocked: comes from cdn.map-widget.example\nform-kit@5.1.0: wait: 4 more day(s)\nold-chart@1.0.4: blocked: no sha512 integrity\npdf-maker@7.3.0: blocked: install script\ndate-kit@3.0.5: OK\ncsv-lite@1.4.0: OK\nevil-mirror@1.0.0: blocked: comes from registry.npmjs.org.evil.example\nBuild: stopped (5 blocked, 1 waiting)\nBuild: allowed\n",
    }),
    quiz("supply-chain-quiz", L("Quiz: Supply chain and secure deployment", "Квіз: Ланцюг постачання й безпечне розгортання"), [
      q(
        "tag-pin",
        L(
          "A workflow uses `some/action@v45`. Why did pinning to a version tag not protect projects in March 2025?",
          "Процес використовує `some/action@v45`. Чому фіксація за тегом версії не захистила проєкти в березні 2025 року?",
        ),
        [
          L("Tags expire after a year", "Теги втрачають чинність за рік"),
          L("Actions ignore the version", "Дії ігнорують версію"),
          L("Tags are only allowed in private repositories", "Теги дозволено лише в приватних репозиторіях"),
          L("A tag can be moved to another commit", "Тег можна перенести на інший коміт"),
        ],
        "d",
        L("Pin third-party actions to a full commit SHA: a commit can't be changed afterwards", "Фіксуйте сторонні дії за повним SHA коміту: коміт потім змінити не можна"),
      ),
      q(
        "release-age",
        L("What does `min-release-age=7` in `.npmrc` protect against?", "Від чого захищає `min-release-age=7` в `.npmrc`?"),
        [
          L("Poisoned releases that are found within days", "Від отруєних релізів, які викривають за кілька днів"),
          L("Old packages with known vulnerabilities that nobody updates", "Від старих пакетів із відомими вразливостями, які ніхто не оновлює"),
          L("Packages without a licence file", "Від пакетів без файла ліцензії"),
          L("Stolen npm tokens of your own team", "Від викрадених токенів npm вашої команди"),
        ],
        "a",
        L("Most malicious versions are removed after hours or days. The price: urgent fixes need a deliberate exception.", "Більшість шкідливих версій вилучають за години чи дні. Ціна: для термінових виправлень потрібен свідомий виняток."),
      ),
      q(
        "federation",
        L(
          "What does workload identity federation change for the pipeline that deploys to Dataverse?",
          "Що змінює workload identity federation для конвеєра, який розгортає в Dataverse?",
        ),
        [
          L("The pipeline no longer needs a security role in the target environment", "Конвеєру більше не потрібна роль безпеки в цільовому середовищі"),
          L("Solutions are signed automatically", "Рішення підписуються автоматично"),
          L("No client secret is stored", "Секрет клієнта не зберігається"),
          L("Every branch may deploy", "Розгортати може кожна гілка"),
        ],
        "c",
        L("The job proves its identity with a short-lived token. It still needs an application user with a role, and the trust should be limited to one repository and environment.", "Завдання підтверджує ідентичність короткоживучим токеном. Користувач застосунку з роллю однаково потрібен, а довіру варто обмежити одним репозиторієм і середовищем."),
      ),
      q(
        "bad-package",
        L(
          "The lock file shows that a poisoned npm version was installed on a build agent yesterday. What is the right reaction?",
          "Файл блокування показує, що вчора на агенті збірки встановили отруєну версію npm-пакета. Яка реакція правильна?",
        ),
        [
          L("Delete `node_modules` and run the build again", "Видалити `node_modules` і знову запустити збірку"),
          L("Rotate every secret the agent could reach", "Замінити всі секрети, доступні агенту"),
          L("Wait for `npm audit` to report it", "Чекати, поки про це повідомить `npm audit`"),
          L("Update all other packages to the newest versions", "Оновити всі інші пакети до найновіших версій"),
        ],
        "b",
        L("Then pin a clean version, rebuild on a clean agent and check what was deployed since", "Потім зафіксувати чисту версію, перезібрати на чистому агенті й перевірити, що відтоді розгортали"),
      ),
      q(
        "prod-controls",
        L("Which of these keep production from being changed past the pipeline? (choose all)", "Що з цього не дає змінити продакшн в обхід конвеєра? (оберіть усі)"),
        [
          L("Block unmanaged customizations is on", "Увімкнено Block unmanaged customizations"),
          L("Makers have System Customizer in production, but promise not to use it", "Мейкери мають System Customizer у продакшні, але обіцяють не користуватися"),
          L("A named person approves the release, never their own change", "Реліз схвалює названа людина, і ніколи не власну зміну"),
          L("Test and production use different application users", "Тест і продакшн мають різних користувачів застосунку"),
        ],
        ["a", "c", "d"],
      ),
    ]),
  ],
};
