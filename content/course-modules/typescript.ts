import { asyncErrorsModule } from "./typescript-modules/async-errors";
import { classesModule } from "./typescript-modules/classes";
import { decoratorsMergingModule } from "./typescript-modules/decorators-merging";
import { enumsModulesModule } from "./typescript-modules/enums-modules";
import { functionsModule } from "./typescript-modules/functions";
import { genericsModule } from "./typescript-modules/generics";
import { gettingStartedModule } from "./typescript-modules/getting-started";
import { iteratorsResourcesModule } from "./typescript-modules/iterators-resources";
import { migrationTestingModule } from "./typescript-modules/migration-testing";
import { objectsInterfacesModule } from "./typescript-modules/objects-interfaces";
import { safetyToolingModule } from "./typescript-modules/safety-tooling";
import { tsInterviewModule } from "./typescript-modules/ts-interview";
import { tuplesRecursiveModule } from "./typescript-modules/tuples-recursive";
import { typeDrivenDesignModule } from "./typescript-modules/type-driven-design";
import { typeOperatorsModule } from "./typescript-modules/type-operators";
import { typescriptDynamicsModule } from "./typescript-modules/typescript-dynamics";
import { unionsNarrowingModule } from "./typescript-modules/unions-narrowing";
import { utilityConditionalModule } from "./typescript-modules/utility-conditional";
import type { ModuleDef } from "./types";

/**
 * The "TypeScript" course: the type system from the first annotation to generics, mapped, conditional and
 * recursive types, decorators and declaration merging, iterators and resources, then type safety at run time,
 * tooling, designing with types, migrating from JavaScript, testing and TypeScript in Dynamics 365 (form
 * scripts and PCF controls).
 * Lecture and task texts live in content/course-modules/typescript/<slide>.<en|uk>.md. Practices are
 * compiled and run in the browser; check them with:
 *   npx tsx scripts/verify-js-practice.ts
 */
export const typescriptModules: ModuleDef[] = [
  gettingStartedModule,
  functionsModule,
  objectsInterfacesModule,
  unionsNarrowingModule,
  classesModule,
  genericsModule,
  typeOperatorsModule,
  utilityConditionalModule,
  tuplesRecursiveModule,
  enumsModulesModule,
  decoratorsMergingModule,
  asyncErrorsModule,
  iteratorsResourcesModule,
  safetyToolingModule,
  typeDrivenDesignModule,
  migrationTestingModule,
  typescriptDynamicsModule,
  tsInterviewModule,
];
