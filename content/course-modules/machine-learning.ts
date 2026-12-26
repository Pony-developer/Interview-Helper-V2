import { framingModule } from "./machine-learning-modules/framing";
import { regressionModule } from "./machine-learning-modules/regression";
import { classificationModule } from "./machine-learning-modules/classification";
import { validationModule } from "./machine-learning-modules/validation";
import { featuresModule } from "./machine-learning-modules/features";
import { treesModule } from "./machine-learning-modules/trees";
import { tuningModule } from "./machine-learning-modules/tuning";
import { unsupervisedModule } from "./machine-learning-modules/unsupervised";
import { productionModule } from "./machine-learning-modules/production";
import { finalModule } from "./machine-learning-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "Machine Learning" course: classical machine learning with scikit-learn, from framing a task to running a model.
 * Lecture and task texts live in content/course-modules/machine-learning/<slide>.<en|uk>.md. Practices run on Pyodide,
 * which ships scikit-learn; check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * machine-learning-modules/course.test.ts checks. After an update of Pyodide the scores may change with the version
 * of scikit-learn.
 */
export const machineLearningModules: ModuleDef[] = [
  framingModule,
  regressionModule,
  classificationModule,
  validationModule,
  featuresModule,
  treesModule,
  tuningModule,
  unsupervisedModule,
  productionModule,
  finalModule,
];
