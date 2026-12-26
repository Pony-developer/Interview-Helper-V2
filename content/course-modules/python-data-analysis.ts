import { numpyModule } from "./python-data-analysis-modules/numpy";
import { pandasBasicsModule } from "./python-data-analysis-modules/pandas-basics";
import { groupingModule } from "./python-data-analysis-modules/grouping";
import { joiningModule } from "./python-data-analysis-modules/joining";
import { cleaningModule } from "./python-data-analysis-modules/cleaning";
import { timeModule } from "./python-data-analysis-modules/time";
import { explorationModule } from "./python-data-analysis-modules/exploration";
import { textModule } from "./python-data-analysis-modules/text";
import { pipelinesModule } from "./python-data-analysis-modules/pipelines";
import { finalModule } from "./python-data-analysis-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "Data Analysis with Python" course: NumPy, pandas 3, cleaning, joining, time, charts, text and data pipelines.
 * Lecture and task texts live in content/course-modules/python-data-analysis/<slide>.<en|uk>.md. Practices run on
 * Pyodide, which ships pandas, NumPy, Matplotlib, DuckDB and Polars; check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * python-data-analysis-modules/course.test.ts checks. After an update of Pyodide the printed tables may change with
 * the version of pandas.
 */
export const pythonDataAnalysisModules: ModuleDef[] = [
  numpyModule,
  pandasBasicsModule,
  groupingModule,
  joiningModule,
  cleaningModule,
  timeModule,
  explorationModule,
  textModule,
  pipelinesModule,
  finalModule,
];
