/**
 * Writes the lecture and practice texts of the English vocabulary course from its word lists:
 *   npx tsx scripts/build-english-vocabulary.ts
 * Run it after changing a unit in content/course-modules/english-vocabulary-modules; the course test fails
 * while the files are out of date. how-this-course-works.<en|uk>.md and the final test's texts are written by
 * hand and left alone.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { vocabularySections } from "@content/course-modules/english-vocabulary-modules/plan";
import { vocabularyTexts } from "@content/course-modules/english-vocabulary-modules/texts";

const dir = path.join(process.cwd(), "content", "course-modules", "english-vocabulary");
mkdirSync(dir, { recursive: true });
const files = vocabularyTexts(vocabularySections);
for (const [name, body] of Object.entries(files)) writeFileSync(path.join(dir, name), body);
console.log(`english-vocabulary: wrote ${Object.keys(files).length} files`);
