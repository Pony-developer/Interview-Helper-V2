import { seededShuffle } from "@/lib/english/normalize";

type Option = { id: string; text: { en: string } };

/** "All of them", "None of the above", "Both": they talk about the other options, so they stay at the end. */
const ABOUT_THE_OTHERS = /^(all|none|both|neither)( of (them|these|the above))?\.?$/i;

/**
 * Authors tend to write the right answer first, which gives it away. This puts the options in a stable
 * pseudo-random order: the same question always looks the same, and answers are stored by option id, so
 * saved results stay valid. `seed` has to be unique per question.
 */
export function orderOptions<T extends Option>(options: readonly T[], seed: string): T[] {
  const about = options.filter((o) => ABOUT_THE_OTHERS.test(o.text.en.trim()));
  return [...seededShuffle(options.filter((o) => !about.includes(o)), seed), ...about];
}
