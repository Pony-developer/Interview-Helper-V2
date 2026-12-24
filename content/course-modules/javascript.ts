import { accessibilityModule } from "./javascript-modules/accessibility";
import { arraysModule } from "./javascript-modules/arrays";
import { asyncAwaitModule } from "./javascript-modules/async-await";
import { asyncGymModule } from "./javascript-modules/async-gym";
import { authSecurityModule } from "./javascript-modules/auth-security";
import { binaryDataModule } from "./javascript-modules/binary-data";
import { browserEventsModule } from "./javascript-modules/browser-events";
import { bugHuntModule } from "./javascript-modules/bug-hunt";
import { cheatSheetsModule } from "./javascript-modules/cheat-sheets";
import { classesModule } from "./javascript-modules/classes";
import { cleanCodeModule } from "./javascript-modules/clean-code";
import { collectionsJsonDatesModule } from "./javascript-modules/collections-json-dates";
import { controlFlowModule } from "./javascript-modules/control-flow";
import { deepDiveModule } from "./javascript-modules/deep-dive";
import { domModule } from "./javascript-modules/dom";
import { dynamicsFormScriptsModule } from "./javascript-modules/dynamics-form-scripts";
import { errorsModule } from "./javascript-modules/errors";
import { esModulesModule } from "./javascript-modules/es-modules";
import { eventLoopModule } from "./javascript-modules/event-loop";
import { finalProjectsModule } from "./javascript-modules/final-projects";
import { frontendArchitectureModule } from "./javascript-modules/frontend-architecture";
import { functionalJsModule } from "./javascript-modules/functional-js";
import { functionsModule } from "./javascript-modules/functions";
import { gettingStartedModule } from "./javascript-modules/getting-started";
import { graphicsModule } from "./javascript-modules/graphics";
import { i18nIntlModule } from "./javascript-modules/i18n-intl";
import { iteratorsGeneratorsModule } from "./javascript-modules/iterators-generators";
import { jsAlgorithmsModule } from "./javascript-modules/js-algorithms";
import { jsInterviewModule } from "./javascript-modules/js-interview";
import { jsPatternsModule } from "./javascript-modules/js-patterns";
import { memoryPerformanceModule } from "./javascript-modules/memory-performance";
import { metaprogrammingModule } from "./javascript-modules/metaprogramming";
import { mockInterviewsTwoModule } from "./javascript-modules/mock-interviews-two";
import { modernJavascriptModule } from "./javascript-modules/modern-javascript";
import { networkStorageModule } from "./javascript-modules/network-storage";
import { nodejsModule } from "./javascript-modules/nodejs";
import { objectsModule } from "./javascript-modules/objects";
import { practiceGymOneModule } from "./javascript-modules/practice-gym-one";
import { practiceGymTwoModule } from "./javascript-modules/practice-gym-two";
import { promisesModule } from "./javascript-modules/promises";
import { promisesInDepthModule } from "./javascript-modules/promises-in-depth";
import { prototypesModule } from "./javascript-modules/prototypes";
import { regularExpressionsModule } from "./javascript-modules/regular-expressions";
import { scopeClosuresModule } from "./javascript-modules/scope-closures";
import { securityTestingModule } from "./javascript-modules/security-testing";
import { stateStreamsModule } from "./javascript-modules/state-streams";
import { stringsModule } from "./javascript-modules/strings";
import { testingGymModule } from "./javascript-modules/testing-gym";
import { textGymModule } from "./javascript-modules/text-gym";
import { thisBindingModule } from "./javascript-modules/this-binding";
import { trickyOutputModule } from "./javascript-modules/tricky-output";
import { typeCoercionModule } from "./javascript-modules/type-coercion";
import { typesOperatorsModule } from "./javascript-modules/types-operators";
import { typescriptBridgeModule } from "./javascript-modules/typescript-bridge";
import { webAppsModule } from "./javascript-modules/web-apps";
import type { ModuleDef } from "./types";

/**
 * The "JavaScript" course: the language from the first line to its advanced corners, then the browser,
 * tooling, algorithms and interview drills. Lecture and task texts live in
 * content/course-modules/javascript/<slide>.<en|uk>.md. Practices run in the browser; check them with:
 *   npx tsx scripts/verify-js-practice.ts
 */
export const javascriptModules: ModuleDef[] = [
  gettingStartedModule,
  typesOperatorsModule,
  controlFlowModule,
  functionsModule,
  stringsModule,
  arraysModule,
  objectsModule,
  typeCoercionModule,
  collectionsJsonDatesModule,
  i18nIntlModule,
  practiceGymOneModule,
  scopeClosuresModule,
  thisBindingModule,
  prototypesModule,
  classesModule,
  errorsModule,
  bugHuntModule,
  eventLoopModule,
  promisesModule,
  asyncAwaitModule,
  promisesInDepthModule,
  iteratorsGeneratorsModule,
  asyncGymModule,
  esModulesModule,
  functionalJsModule,
  metaprogrammingModule,
  regularExpressionsModule,
  textGymModule,
  memoryPerformanceModule,
  binaryDataModule,
  domModule,
  browserEventsModule,
  accessibilityModule,
  networkStorageModule,
  webAppsModule,
  graphicsModule,
  securityTestingModule,
  nodejsModule,
  typescriptBridgeModule,
  cleanCodeModule,
  testingGymModule,
  authSecurityModule,
  modernJavascriptModule,
  jsPatternsModule,
  stateStreamsModule,
  frontendArchitectureModule,
  jsAlgorithmsModule,
  practiceGymTwoModule,
  deepDiveModule,
  dynamicsFormScriptsModule,
  jsInterviewModule,
  trickyOutputModule,
  cheatSheetsModule,
  mockInterviewsTwoModule,
  finalProjectsModule,
];
