import { lectureSlug, overToYouSlug, practiceSlug, renderLecture, renderOverToYou, renderPractice, type VocabSection } from "./shared";

/** The generated slide texts of the course, by file name (<slug>.<en|uk>.md). */
export function vocabularyTexts(sections: VocabSection[]): Record<string, string> {
  const files: Record<string, string> = {};
  for (const lang of ["en", "uk"] as const)
    for (const s of sections) {
      for (const u of s.units) {
        files[`${lectureSlug(u)}.${lang}.md`] = renderLecture(u, lang);
        files[`${practiceSlug(u)}.${lang}.md`] = renderPractice(u, lang);
      }
      files[`${overToYouSlug(s)}.${lang}.md`] = renderOverToYou(s, lang);
    }
  return files;
}
