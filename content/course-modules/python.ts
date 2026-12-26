import { collectionsModule } from "./python-modules/collections";
import { controlFlowModule } from "./python-modules/control-flow";
import { firstStepsModule } from "./python-modules/first-steps";
import { iteratorsGeneratorsModule } from "./python-modules/iterators-generators";
import { errorsFilesModule } from "./python-modules/errors-files";
import { classesModule } from "./python-modules/classes";
import { decoratorsModule } from "./python-modules/decorators";
import { typeHintsModule } from "./python-modules/type-hints";
import { pydanticModule } from "./python-modules/pydantic";
import { asyncioModule } from "./python-modules/asyncio";
import { projectsTestingModule } from "./python-modules/projects-testing";
import { fastapiModule } from "./python-modules/fastapi";
import { pythonInterviewModule } from "./python-modules/python-interview";
import type { ModuleDef } from "./types";

/**
 * The "Python" course: the language for building AI applications, from the first program to classes, typing,
 * Pydantic, asyncio, tests and web APIs with FastAPI, and a final interview module. Lecture and task texts live in
 * content/course-modules/python/<slide>.<en|uk>.md. Practices run on real CPython in the browser (Pyodide,
 * src/lib/runner/python.ts); check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output:
 * content/course-modules/python-modules/course.test.ts runs them all.
 */
export const pythonModules: ModuleDef[] = [
  firstStepsModule,
  controlFlowModule,
  collectionsModule,
  iteratorsGeneratorsModule,
  errorsFilesModule,
  classesModule,
  decoratorsModule,
  typeHintsModule,
  pydanticModule,
  asyncioModule,
  projectsTestingModule,
  fastapiModule,
  pythonInterviewModule,
];
