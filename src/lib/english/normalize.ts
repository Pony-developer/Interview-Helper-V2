/**
 * How learner answers are compared with the key in "english" practices.
 *
 * Answers are compared after normalising: case, curly quotes, spacing and punctuation don't matter, and a
 * contraction equals its full form ("I've been" = "I have been", "doesn't" = "does not", "can't" = "cannot").
 * "'s" may stand for "is", "has" or a possessive, and "'d" for "had" or "would", so every reading is tried.
 */

const QUOTES: [RegExp, string][] = [
  [/[‘’‛′`´]/g, "'"],
  [/[“”„″]/g, '"'],
  [/[–—]/g, "-"],
  [/…/g, "..."],
];

/** Lower case, straight quotes, single spaces, no punctuation except apostrophes and hyphens inside words. */
export function normalizeText(s: string): string {
  let out = s.normalize("NFKC");
  for (const [re, to] of QUOTES) out = out.replace(re, to);
  return out
    .toLowerCase()
    .replace(/[.,!?;:"()[\]{}«»]/g, " ")
    .replace(/(^|\s)['-]+|['-]+(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const FIXED: [RegExp, string][] = [
  [/\bwon't\b/g, "will not"],
  [/\bshan't\b/g, "shall not"],
  [/\bcan't\b/g, "cannot"],
  [/\bain't\b/g, "is not"],
  [/\b(\w+)n't\b/g, "$1 not"],
  [/\b(\w+)'m\b/g, "$1 am"],
  [/\b(\w+)'re\b/g, "$1 are"],
  [/\b(\w+)'ve\b/g, "$1 have"],
  [/\b(\w+)'ll\b/g, "$1 will"],
  [/\bcan not\b/g, "cannot"],
];

const AMBIGUOUS = /\b(\w+)'(s|d)\b/g;
const READINGS: Record<string, string[]> = { s: ["'s", " is", " has"], d: ["'d", " had", " would"] };
/** More ambiguous tokens than this are compared as written (3^6 = 729 readings at most). */
const MAX_AMBIGUOUS = 6;

/** Every reading of a normalised answer: contractions expanded, "'s" and "'d" in all their meanings. */
export function readings(answer: string): string[] {
  let base = normalizeText(answer);
  for (const [re, to] of FIXED) base = base.replace(re, to);
  const parts = base.split(AMBIGUOUS);
  // split with two groups gives [text, word, s|d, text, word, s|d, …, text]
  const count = (parts.length - 1) / 3;
  if (count === 0 || count > MAX_AMBIGUOUS) return [base];
  let out = [parts[0]];
  for (let i = 0; i < count; i++) {
    const word = parts[1 + i * 3];
    const kind = parts[2 + i * 3];
    const tail = parts[3 + i * 3];
    out = out.flatMap((head) => READINGS[kind].map((r) => head + word + r + tail));
  }
  return out;
}

/** True when the learner's answer means the same as one of the accepted answers. */
export function matchesAny(answer: string, accepted: readonly string[]): boolean {
  if (!answer.trim()) return accepted.some((a) => !a.trim());
  const mine = new Set(readings(answer));
  return accepted.some((a) => readings(a).some((r) => mine.has(r)));
}

/** The accepted answer closest to the learner's one, for feedback (fewest differing words). */
export function closest(answer: string, accepted: readonly string[]): string {
  let best = accepted[0] ?? "";
  let bestScore = Infinity;
  for (const a of accepted) {
    const d = wordDiff(answer, a).filter((p) => p.op !== "same").length;
    if (d < bestScore) {
      best = a;
      bestScore = d;
    }
  }
  return best;
}

export type DiffPart = { op: "same" | "missing" | "extra"; word: string };

/**
 * A word-by-word comparison of the learner's text with the target, for dictations and rewrites:
 * "missing" words are in the target only, "extra" words in the learner's text only. Words are compared
 * normalised, but shown as the target (or the learner) wrote them.
 */
export function wordDiff(mine: string, target: string): DiffPart[] {
  const a = mine.split(/\s+/).filter(Boolean);
  const b = target.split(/\s+/).filter(Boolean);
  const key = (w: string) => normalizeText(w);
  const n = a.length;
  const m = b.length;
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) lcs[i][j] = key(a[i]) === key(b[j]) ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
  const out: DiffPart[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (key(a[i]) === key(b[j])) {
      out.push({ op: "same", word: b[j] });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) out.push({ op: "extra", word: a[i++] });
    else out.push({ op: "missing", word: b[j++] });
  }
  while (i < n) out.push({ op: "extra", word: a[i++] });
  while (j < m) out.push({ op: "missing", word: b[j++] });
  return out;
}

/**
 * Words as exam boards count them for "two to five words" tasks: a contraction is two words
 * ("didn't" = did not), a hyphenated word is one.
 */
export function countWords(s: string): number {
  const words = normalizeText(s).split(" ").filter(Boolean);
  return words.reduce((n, w) => n + (/\w'(?:s|d|m|re|ve|ll|t)$/.test(w) ? 2 : 1), 0);
}

/** Whether the text uses the word (or phrase) on its own, not inside another word. */
export function containsWord(text: string, word: string): boolean {
  const w = ` ${normalizeText(word)} `;
  // "haven't" contains "have", "I'd" contains "would": contractions are read in full as well.
  return [normalizeText(text), ...readings(text)].some((t) => ` ${t} `.includes(w));
}

/** Whether a "two to five words" answer has the key word and the right length. */
export function keyWordProblem(value: string, keyword: string, min = 2, max = 5): "keyword" | "short" | "long" | null {
  if (!containsWord(value, keyword)) return "keyword";
  const n = countWords(value);
  return n < min ? "short" : n > max ? "long" : null;
}

/** A stable shuffle, so a word bank or a set of tiles keeps its order between visits. */
export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
