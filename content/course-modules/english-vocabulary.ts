import { englishPractice } from "./english-modules/shared";
import { vocabularySections } from "./english-vocabulary-modules/plan";
import { finalTestExercise, L, sectionModule } from "./english-vocabulary-modules/shared";
import type { ModuleDef } from "./types";

/**
 * The "English Vocabulary: Pre-Intermediate and Intermediate" course: one module per section of the
 * syllabus (./english-vocabulary-modules/plan.ts), each unit a lecture and a practice, each section closed by
 * "Over to you" and a quiz, and a final test. Lecture texts are generated from the word lists into
 * content/course-modules/english-vocabulary/<slug>.<en|uk>.md by scripts/build-english-vocabulary.ts.
 */
export const englishVocabularyModules: ModuleDef[] = [
  ...vocabularySections.map((s, i) =>
    sectionModule(s, i === 0 ? [{ kind: "lecture", slug: "how-this-course-works", title: L("How this course works", "Як побудований курс") }] : []),
  ),
  {
    slug: "final-test",
    title: L("Final test", "Підсумковий тест"),
    slides: [englishPractice({ slug: "vocabulary-final-test", title: L("Final test: words from the whole course", "Підсумковий тест: слова з усього курсу"), exercise: finalTestExercise(vocabularySections), maxScore: 10 })],
  },
];
