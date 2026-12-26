import { neuronsModule } from "./deep-learning-modules/neurons";
import { backpropModule } from "./deep-learning-modules/backprop";
import { pytorchModule } from "./deep-learning-modules/pytorch";
import { trainingModule } from "./deep-learning-modules/training";
import { visionModule } from "./deep-learning-modules/vision";
import { sequencesModule } from "./deep-learning-modules/sequences";
import { attentionModule } from "./deep-learning-modules/attention";
import { transformersModule } from "./deep-learning-modules/transformers";
import { fineTuningModule } from "./deep-learning-modules/fine-tuning";
import { finalModule } from "./deep-learning-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "Deep Learning and Transformers" course: from a single neuron to a small GPT, fine-tuning and quantization.
 * Lecture and task texts live in content/course-modules/deep-learning/<slide>.<en|uk>.md. Practices run on Pyodide,
 * which has no PyTorch, so networks are written on NumPy with the same structure as in PyTorch; check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * deep-learning-modules/course.test.ts checks. PyTorch and Hugging Face examples have no such block: the tests only
 * parse them.
 */
export const deepLearningModules: ModuleDef[] = [
  neuronsModule,
  backpropModule,
  pytorchModule,
  trainingModule,
  visionModule,
  sequencesModule,
  attentionModule,
  transformersModule,
  fineTuningModule,
  finalModule,
];
