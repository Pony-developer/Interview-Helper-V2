import type { CourseContent } from "../../courses";
import type { EnglishKind } from "@/lib/english/spec";
import type { Localized } from "../types";

/**
 * The structure of the "English Grammar: Intermediate" course, before any content is written.
 *
 * The course follows the syllabus of a classic intermediate (B1–B2) grammar book: sixteen units of grammar,
 * a revision module after every four units, and a progress test after every two. Every unit has the same
 * shape, after the way such books teach: a structure is first presented (lecture), then practised in
 * controlled exercises (one practice slide per exercise, each in the playground that suits it), then used
 * more freely in speaking (dialogue) and writing, and finally checked (quiz). The exercises themselves are
 * written for this course; the book only shaped the syllabus and the kinds of exercise.
 *
 * Filling a module in: write each slide's Markdown (content/course-modules/english-intermediate/<slug>.<en|uk>.md)
 * and, for a practice, its exercise with `englishPractice` (./shared.ts); a quiz gets its questions. Then list the
 * finished modules in content/course-modules/english-intermediate.ts, register that in ./index.ts and add
 * `englishIntermediateCourse` to content/courses.ts. The course isn't in the catalogue until then: a seeded course
 * is published, and an empty one would only say "no modules yet". Meanwhile the plan is shown at
 * /dev/english/course and checked by plan.test.ts.
 */

export type PlannedSlide =
  /** Theory: what the lecture explains. */
  | { kind: "lecture"; slug: string; title: Localized; covers: string[] }
  /** One exercise: the playgrounds its sections use and what it trains. */
  | { kind: "practice"; slug: string; title: Localized; playgrounds: EnglishKind[]; focus: string }
  /** A concept check on the unit's rules. */
  | { kind: "quiz"; slug: string; title: Localized; focus: string };

export type PlannedModule = {
  slug: string;
  title: Localized;
  /** What the module is for, in one line. */
  goal: Localized;
  slides: PlannedSlide[];
};

const L = (en: string, uk: string): Localized => ({ en, uk });
const lecture = (slug: string, en: string, uk: string, covers: string[]): PlannedSlide => ({ kind: "lecture", slug, title: L(en, uk), covers });
const practice = (slug: string, en: string, uk: string, playgrounds: EnglishKind[], focus: string): PlannedSlide => ({
  kind: "practice",
  slug,
  title: L(en, uk),
  playgrounds,
  focus,
});
const quiz = (slug: string, en: string, uk: string, focus: string): PlannedSlide => ({ kind: "quiz", slug, title: L(en, uk), focus });

/**
 * The end of every unit: the unit's word work (prepositions and a group of phrasal verbs), "in other words"
 * transformations, speaking, writing and the unit quiz.
 */
function unitEnd(
  u: string,
  o: { phrasal: string; prepositions: string; speaking: [string, string, string]; writing: [string, string, string]; quiz: string },
): PlannedSlide[] {
  return [
    lecture(`${u}-words`, `Prepositions and phrasal verbs with "${o.phrasal}"`, `Прийменники та фразові дієслова з «${o.phrasal}»`, [o.prepositions, `phrasal verbs with ${o.phrasal}: meanings and examples`]),
    practice(`${u}-prepositions`, "Practice: prepositions", "Практика: прийменники", ["word-bank", "pick-word"], o.prepositions),
    practice(`${u}-phrasal-verbs`, `Practice: phrasal verbs with "${o.phrasal}"`, `Практика: фразові дієслова з «${o.phrasal}»`, ["match", "cloze"], `phrasal verbs with ${o.phrasal}`),
    practice(`${u}-in-other-words`, "In other words", "Іншими словами", ["key-word"], "sentence transformations with a key word"),
    practice(`${u}-speaking`, o.speaking[0], o.speaking[1], ["dialogue"], o.speaking[2]),
    practice(`${u}-writing`, o.writing[0], o.writing[1], ["writing"], o.writing[2]),
    quiz(`${u}-quiz`, "Unit quiz", "Тест розділу", o.quiz),
  ];
}

/** A progress test on two units: the format of the book's progress tests, played as one exercise. */
const progressTest = (slug: string, units: string, uk: string): PlannedSlide =>
  practice(slug, `Progress test: ${units}`, `Контрольна робота: ${uk}`, ["multiple-choice", "key-word", "cloze"], `everything in ${units}, without hints`);

export const englishIntermediateCourse: CourseContent = {
  slug: "english-intermediate",
  title: { en: "English Grammar: Intermediate (B1–B2)", uk: "Граматика англійської: Intermediate (B1–B2)" },
  summary: {
    en: "The grammar of intermediate English, learned the way a good grammar book teaches it: see a structure, practise it in exercises of many kinds, then use it when you speak and write. Every tense and form from the present simple to reported speech, with gap fills, word banks, sentence building, error hunting, matching, dictations and dialogues that your browser reads aloud and listens to.",
    uk: "Граматика англійської рівня intermediate, вивчена так, як навчає хороший підручник: побачте конструкцію, відпрацюйте її у вправах різних типів, а тоді вживайте в мовленні й на письмі. Усі часи й форми від present simple до непрямої мови: пропуски, банки слів, побудова речень, пошук помилок, відповідності, диктанти й діалоги, які браузер читає вголос і слухає.",
  },
  topics: [
    { en: "Present, past and future forms", uk: "Теперішні, минулі та майбутні форми" },
    { en: "Infinitives, -ing forms and participles", uk: "Інфінітив, -ing форма та дієприкметники" },
    { en: "Modal verbs and the passive", uk: "Модальні дієслова та пасивний стан" },
    { en: "Clauses, conditionals and wishes", uk: "Підрядні речення, умовні речення та побажання" },
    { en: "Relative clauses, reported speech and the causative", uk: "Відносні речення, непряма мова та каузатив" },
    { en: "Nouns, articles, adjectives, adverbs and pronouns", uk: "Іменники, артиклі, прикметники, прислівники та займенники" },
    { en: "Questions, prepositions and linking words", uk: "Запитання, прийменники та сполучні слова" },
    { en: "Prepositions and phrasal verbs in every unit", uk: "Прийменники й фразові дієслова в кожному розділі" },
  ],
};

export const englishIntermediatePlan: PlannedModule[] = [
  {
    slug: "start",
    title: L("Start here", "Почніть звідси"),
    goal: L("Learn how the exercises work and find out where your gaps are.", "Дізнайтеся, як працюють вправи, і з'ясуйте, де ваші прогалини."),
    slides: [
      lecture("how-the-course-works", "How this course works", "Як побудований курс", [
        "the shape of a unit: presentation, controlled practice, speaking, writing, check",
        "the playgrounds: typing, word banks, tiles, matching, listening and speaking in the browser",
        "how answers are checked: contractions, spelling, the key; how to retry",
      ]),
      practice("playground-tour", "Try every kind of exercise", "Спробуйте всі типи вправ", ["cloze", "word-bank", "pick-word", "multiple-choice", "sort", "unscramble", "insert-word", "find-error", "match", "dialogue", "dictation"], "one easy item in each playground"),
      practice("placement-check", "Where are you now?", "Який у вас рівень?", ["multiple-choice", "cloze", "key-word"], "a short mixed test across the whole course"),
    ],
  },
  {
    slug: "present-forms",
    title: L("Unit 1. Present forms", "Розділ 1. Теперішні форми"),
    goal: L("Talk about habits, facts, changes and experiences.", "Говоріть про звички, факти, зміни та досвід."),
    slides: [
      lecture("present-simple-continuous", "Present simple and present continuous", "Present Simple і Present Continuous", [
        "form: affirmative, negative, questions, short answers",
        "spelling of -s/-es/-ies and -ing",
        "uses: habits, facts, timetables vs actions now, temporary situations, changes, annoying habits with always",
        "time expressions",
      ]),
      practice("spelling-s-ing", "Spelling: -s and -ing", "Правопис: -s і -ing", ["sort", "table"], "third person -s/-es/-ies and -ing spelling rules"),
      practice("simple-or-continuous", "Simple or continuous?", "Simple чи Continuous?", ["prompts", "cloze", "pick-word"], "choosing the present simple or continuous; facts vs changes"),
      lecture("state-verbs-frequency", "State verbs and adverbs of frequency", "Дієслова стану та прислівники частотності", [
        "verbs not used in continuous forms (know, like, believe…) and verbs with two meanings (think, have, see)",
        "adverbs of frequency: meaning and position",
      ]),
      practice("adverbs-of-frequency", "Adverbs of frequency", "Прислівники частотності", ["insert-word", "prompts"], "position of always, usually, never…; describing a routine from a card"),
      practice("state-verbs", "State verbs", "Дієслова стану", ["pick-word", "find-error"], "state verbs vs action meanings"),
      lecture("present-perfect", "Present perfect and present perfect continuous", "Present Perfect і Present Perfect Continuous", [
        "form and uses: experience, recent result, unfinished time, duration",
        "for, since, already, yet, just, ever, never, so far, lately",
        "have been (to) vs have gone (to)",
        "present perfect vs present perfect continuous",
      ]),
      practice("for-since-time-words", "for, since and time words", "for, since і слова часу", ["word-bank", "insert-word"], "for/since; already, yet, just, ever"),
      practice("perfect-simple-or-continuous", "Perfect simple or continuous?", "Perfect Simple чи Continuous?", ["cloze", "prompts"], "results vs duration; describing a scene and its changes"),
      practice("been-or-gone", "have been or have gone?", "have been чи have gone?", ["pick-word", "cloze"], "been/gone in short dialogues"),
      practice("present-forms-review", "All present forms", "Усі теперішні форми", ["multiple-choice", "cloze", "find-error"], "choosing among all four present forms"),
      ...unitEnd("u01", {
        phrasal: "break",
        prepositions: "verbs + prepositions: belong to, listen to, look at, wait for…",
        speaking: ["Speaking: what's changing?", "Мовлення: що змінюється?", "talking about changes and how long things have been happening"],
        writing: ["Writing: an article about change", "Письмо: стаття про зміни", "an article using present continuous and present perfect"],
        quiz: "the rules of the present forms",
      }),
    ],
  },
  {
    slug: "past-forms",
    title: L("Unit 2. Past forms", "Розділ 2. Минулі форми"),
    goal: L("Tell stories and talk about past habits.", "Розповідайте історії та говоріть про звички в минулому."),
    slides: [
      lecture("past-simple-continuous", "Past simple and past continuous", "Past Simple і Past Continuous", [
        "form and spelling of -ed; irregular verbs",
        "finished actions, sequences, background and interrupted actions, simultaneous actions",
      ]),
      practice("irregular-verbs-1", "Irregular verbs", "Неправильні дієслова", ["table", "dictation"], "past simple and past participle of common irregular verbs"),
      practice("past-simple-or-continuous", "Simple or continuous?", "Simple чи Continuous?", ["cloze", "multiple-choice"], "stories with when/while"),
      lecture("used-to", "used to, be used to, get used to", "used to, be used to, get used to", ["past habits and states with used to and would", "be used to / get used to + -ing"]),
      practice("used-to-practice", "used to and would", "used to і would", ["prompts", "pick-word"], "then and now; be/get used to"),
      lecture("past-perfect", "Past perfect and past perfect continuous", "Past Perfect і Past Perfect Continuous", ["the earlier past", "duration before a past moment", "time words: by the time, before, after, already"]),
      practice("past-perfect-practice", "The earlier past", "Попереднє минуле", ["cloze", "rewrite"], "joining two past events"),
      practice("past-forms-review", "All past forms", "Усі минулі форми", ["cloze", "multiple-choice", "find-error"], "a story in all past forms"),
      ...unitEnd("u02", {
        phrasal: "bring",
        prepositions: "adjectives + prepositions: afraid of, good at, interested in…",
        speaking: ["Speaking: what happened?", "Мовлення: що сталося?", "telling a story and reacting to one"],
        writing: ["Writing: a story", "Письмо: розповідь", "a short story with past forms and time linkers"],
        quiz: "the rules of the past forms",
      }),
      progressTest("progress-test-1", "units 1–2", "розділи 1–2"),
    ],
  },
  {
    slug: "future-forms",
    title: L("Unit 3. Future forms", "Розділ 3. Майбутні форми"),
    goal: L("Talk about plans, arrangements, predictions and schedules.", "Говоріть про плани, домовленості, прогнози та розклади."),
    slides: [
      lecture("will-going-to", "will and be going to", "will і be going to", ["predictions, decisions, promises, offers", "plans and evidence-based predictions"]),
      practice("will-or-going-to", "will or going to?", "will чи going to?", ["pick-word", "dialogue"], "decisions on the spot vs plans"),
      lecture("present-for-future", "Present forms for the future", "Теперішні форми для майбутнього", ["present continuous for arrangements", "present simple for timetables", "time clauses: when, until, as soon as + present"]),
      practice("arrangements-timetables", "Arrangements and timetables", "Домовленості та розклади", ["prompts", "cloze"], "a diary and a timetable"),
      lecture("future-continuous-perfect", "Future continuous and future perfect", "Future Continuous і Future Perfect", ["actions in progress at a future time", "actions finished by a future time", "future perfect continuous"]),
      practice("future-continuous-perfect-practice", "This time next year", "Цього часу наступного року", ["prompts", "cloze"], "in progress vs finished by a future time"),
      practice("future-forms-review", "All future forms", "Усі майбутні форми", ["multiple-choice", "cloze", "find-error"], "choosing among all future forms"),
      ...unitEnd("u03", {
        phrasal: "call",
        prepositions: "nouns + prepositions: a reason for, an increase in, a solution to…",
        speaking: ["Speaking: making plans", "Мовлення: плануємо", "arranging to meet and talking about plans"],
        writing: ["Writing: a letter about plans", "Письмо: лист про плани", "an informal letter about future plans"],
        quiz: "the rules of the future forms",
      }),
    ],
  },
  {
    slug: "infinitive-ing",
    title: L("Unit 4. Infinitive, -ing form and participles", "Розділ 4. Інфінітив, -ing форма та дієприкметники"),
    goal: L("Choose between to-infinitive, bare infinitive and -ing.", "Обирайте між to-інфінітивом, інфінітивом без to та -ing."),
    slides: [
      lecture("infinitive-forms", "The infinitive", "Інфінітив", ["to-infinitive and bare infinitive", "verbs followed by each", "make and let"]),
      lecture("ing-form", "The -ing form", "-ing форма", ["-ing as a subject and after prepositions", "verbs followed by -ing", "verbs with a change in meaning: remember, stop, try, regret"]),
      practice("infinitive-or-ing", "Infinitive or -ing?", "Інфінітив чи -ing?", ["sort", "pick-word", "cloze"], "verb patterns"),
      practice("change-of-meaning", "remember, stop, try", "remember, stop, try", ["match", "rewrite"], "verbs that change meaning"),
      lecture("too-enough", "too and enough", "too і enough", ["too + adjective + to", "adjective + enough + to", "enough + noun"]),
      practice("too-enough-practice", "too and enough", "too і enough", ["unscramble", "key-word"], "word order with too/enough"),
      lecture("participles", "Participles", "Дієприкметники", ["present and past participles as adjectives (-ing/-ed)", "participle clauses"]),
      practice("participles-practice", "-ing or -ed?", "-ing чи -ed?", ["pick-word", "rewrite"], "-ing/-ed adjectives and participle clauses"),
      ...unitEnd("u04", {
        phrasal: "carry",
        prepositions: "verbs + -ing after prepositions: insist on, look forward to, succeed in…",
        speaking: ["Speaking: likes and plans", "Мовлення: вподобання та плани", "talking about likes, dislikes and plans with verb patterns"],
        writing: ["Writing: an email of advice", "Письмо: лист із порадами", "advice to a friend using verb patterns"],
        quiz: "infinitive and -ing patterns",
      }),
      progressTest("progress-test-2", "units 3–4", "розділи 3–4"),
    ],
  },
  {
    slug: "revision-1",
    title: L("Revision 1 (units 1–4)", "Повторення 1 (розділи 1–4)"),
    goal: L("Bring the tenses and verb patterns together.", "Поєднайте часи та дієслівні конструкції."),
    slides: [
      practice("revision-1-tenses", "Tenses together", "Часи разом", ["cloze", "multiple-choice"], "present, past and future forms side by side"),
      practice("revision-1-patterns", "Verb patterns and prepositions", "Дієслівні конструкції та прийменники", ["pick-word", "word-bank"], "infinitive/-ing; prepositions and particles of units 1–4"),
      practice("revision-1-transformations", "In other words", "Іншими словами", ["key-word", "find-error"], "transformations and mistakes from units 1–4"),
      quiz("revision-1-quiz", "Revision quiz", "Тест на повторення", "units 1–4"),
    ],
  },
  {
    slug: "modal-verbs",
    title: L("Unit 5. Modal verbs", "Розділ 5. Модальні дієслова"),
    goal: L("Express obligation, ability, permission, possibility, advice and criticism.", "Висловлюйте обов'язок, здатність, дозвіл, можливість, пораду та критику."),
    slides: [
      lecture("modals-obligation", "Obligation and necessity", "Обов'язок і необхідність", ["must vs have to", "mustn't vs needn't / don't have to", "didn't need to vs needn't have done"]),
      practice("obligation-practice", "must, have to, needn't", "must, have to, needn't", ["pick-word", "prompts"], "rules and signs"),
      lecture("modals-ability-permission", "Ability, permission and requests", "Здатність, дозвіл і прохання", ["can, could, be able to", "may, might, can for permission", "requests and offers: shall, will, would"]),
      practice("ability-permission-practice", "Can you…?", "Can you…?", ["dialogue", "cloze"], "asking for and giving permission; offers"),
      lecture("modals-deduction", "Possibility and deduction", "Можливість і логічні припущення", ["may, might, could", "must and can't for deductions", "deductions about the past: must have, can't have"]),
      practice("deduction-practice", "It must be…", "It must be…", ["prompts", "rewrite"], "deductions from evidence"),
      lecture("modals-advice", "Advice and criticism", "Порада та критика", ["should, ought to, had better", "should have done for criticism"]),
      practice("advice-practice", "You should…", "You should…", ["dialogue", "key-word"], "giving advice and criticising the past"),
      practice("modals-review", "All modal verbs", "Усі модальні дієслова", ["match", "multiple-choice", "find-error"], "matching meanings to modals"),
      ...unitEnd("u05", {
        phrasal: "come",
        prepositions: "prepositions after adjectives of feeling: angry with, proud of, worried about…",
        speaking: ["Speaking: rules and advice", "Мовлення: правила й поради", "rules at school or work, and advice"],
        writing: ["Writing: a list of rules", "Письмо: перелік правил", "rules and advice for visitors"],
        quiz: "the meanings of the modal verbs",
      }),
    ],
  },
  {
    slug: "passive",
    title: L("Unit 6. The passive", "Розділ 6. Пасивний стан"),
    goal: L("Focus on the action, not on who does it.", "Наголошуйте на дії, а не на тому, хто її виконує."),
    slides: [
      lecture("passive-forms", "The passive: forms", "Пасив: форми", ["be + past participle in every tense", "by + agent: when to use it", "passive with modals"]),
      practice("passive-forms-practice", "Passive forms", "Пасивні форми", ["table", "cloze"], "the passive in each tense"),
      lecture("passive-uses", "The passive: uses", "Пасив: вживання", ["verbs with two objects", "it is said that / he is said to", "the passive of -ing and infinitive"]),
      practice("active-to-passive", "Active to passive", "З активного в пасивний", ["rewrite", "key-word"], "turning active sentences into passive ones"),
      practice("passive-in-texts", "The passive in news and processes", "Пасив у новинах і процесах", ["cloze", "unscramble"], "how things are made; news reports"),
      ...unitEnd("u06", {
        phrasal: "cut",
        prepositions: "by, with and of: made by, made with, made of…",
        speaking: ["Speaking: how is it made?", "Мовлення: як це зроблено?", "describing a process"],
        writing: ["Writing: a news report", "Письмо: новинний репортаж", "a short news report using the passive"],
        quiz: "the passive",
      }),
      progressTest("progress-test-3", "units 5–6", "розділи 5–6"),
    ],
  },
  {
    slug: "clauses",
    title: L("Unit 7. Clauses", "Розділ 7. Підрядні речення"),
    goal: L("Join ideas with clauses of time, result, reason, purpose, contrast and manner.", "Поєднуйте думки підрядними часу, наслідку, причини, мети, допусту та способу дії."),
    slides: [
      lecture("time-clauses", "Time clauses", "Підрядні часу", ["when, while, before, after, until, as soon as", "no future tense after time conjunctions"]),
      practice("time-clauses-practice", "Time clauses", "Підрядні часу", ["cloze", "find-error"], "tenses in time clauses"),
      lecture("result-reason-purpose", "Result, reason and purpose", "Наслідок, причина й мета", ["so…that, such…that", "because, as, since", "to, in order to, so that"]),
      practice("result-reason-purpose-practice", "so, such, because, so that", "so, such, because, so that", ["pick-word", "key-word"], "joining sentences"),
      lecture("contrast-manner", "Contrast, manner and exclamations", "Допуст, спосіб дії та окличні речення", ["although, even though, in spite of, despite, however", "as if, as though", "what a…! how…!"]),
      practice("contrast-practice", "although, despite, however", "although, despite, however", ["rewrite", "match"], "linking contrasting ideas"),
      ...unitEnd("u07", {
        phrasal: "do",
        prepositions: "prepositions of reason and purpose: because of, due to, for…",
        speaking: ["Speaking: pros and cons", "Мовлення: за і проти", "arguing for and against"],
        writing: ["Writing: for and against", "Письмо: «за» і «проти»", "a for-and-against essay with linkers"],
        quiz: "clauses and linkers",
      }),
    ],
  },
  {
    slug: "conditionals",
    title: L("Unit 8. Conditionals and wishes", "Розділ 8. Умовні речення та побажання"),
    goal: L("Talk about real and imaginary situations, regrets and preferences.", "Говоріть про реальні й уявні ситуації, жаль і вподобання."),
    slides: [
      lecture("conditionals-0-3", "Conditionals: types 0–3", "Умовні речення: типи 0–3", ["zero, first, second and third conditionals", "unless, provided, as long as", "mixed conditionals"]),
      practice("conditionals-practice", "If…", "If…", ["match", "cloze", "prompts"], "matching halves and completing conditionals"),
      practice("conditionals-rewrite", "Conditionals: rewrite", "Умовні: перефразування", ["rewrite", "key-word"], "from facts to conditionals"),
      lecture("wishes", "Wishes", "Побажання", ["wish / if only + past for the present", "wish + past perfect for regrets", "wish + would for annoyance"]),
      practice("wishes-practice", "I wish…", "I wish…", ["prompts", "pick-word"], "wishes and regrets"),
      lecture("would-rather-had-better", "would rather, had better and the unreal past", "would rather, had better та нереальне минуле", ["would rather + bare infinitive / + past", "had better", "it's time, suppose, as if + past"]),
      practice("unreal-past-practice", "It's time we…", "It's time we…", ["cloze", "find-error"], "the unreal past"),
      ...unitEnd("u08", {
        phrasal: "fall",
        prepositions: "phrases with in, on and at: in case of, on condition that, at all costs…",
        speaking: ["Speaking: what would you do?", "Мовлення: що б ви зробили?", "imaginary situations and dilemmas"],
        writing: ["Writing: a letter of regret", "Письмо: лист жалю", "regrets and wishes"],
        quiz: "conditionals and wishes",
      }),
      progressTest("progress-test-4", "units 7–8", "розділи 7–8"),
    ],
  },
  {
    slug: "revision-2",
    title: L("Revision 2 (units 1–8)", "Повторення 2 (розділи 1–8)"),
    goal: L("Mix tenses, modals, the passive, clauses and conditionals.", "Поєднайте часи, модальні, пасив, підрядні та умовні речення."),
    slides: [
      practice("revision-2-grammar", "Grammar together", "Граматика разом", ["cloze", "multiple-choice"], "units 1–8 in context"),
      practice("revision-2-words", "Prepositions and phrasal verbs", "Прийменники та фразові дієслова", ["word-bank", "match"], "words of units 5–8"),
      practice("revision-2-transformations", "In other words", "Іншими словами", ["key-word", "find-error"], "transformations of units 1–8"),
      quiz("revision-2-quiz", "Revision quiz", "Тест на повторення", "units 1–8"),
    ],
  },
  {
    slug: "relatives",
    title: L("Unit 9. Relative clauses", "Розділ 9. Відносні підрядні речення"),
    goal: L("Say which person or thing you mean, and add extra information.", "Уточнюйте, про кого чи що йдеться, і додавайте інформацію."),
    slides: [
      lecture("relative-pronouns", "Relative pronouns and adverbs", "Відносні займенники та прислівники", ["who, which, that, whose, whom", "where, when, why", "leaving out the pronoun"]),
      practice("relative-pronouns-practice", "who, which, whose…", "who, which, whose…", ["word-bank", "pick-word"], "choosing the relative"),
      lecture("defining-non-defining", "Defining and non-defining clauses", "Означальні та неозначальні підрядні", ["commas and meaning", "that only in defining clauses"]),
      practice("joining-with-relatives", "Join the sentences", "Поєднайте речення", ["rewrite", "find-error"], "joining with relatives; commas"),
      practice("relatives-definitions", "What is it?", "Що це?", ["match", "prompts"], "definitions with relative clauses"),
      ...unitEnd("u09", {
        phrasal: "get",
        prepositions: "prepositions in relative clauses: the person to whom…, the house in which…",
        speaking: ["Speaking: guess the word", "Мовлення: вгадайте слово", "defining people, places and things"],
        writing: ["Writing: describing a place", "Письмо: опис місця", "a description using relative clauses"],
        quiz: "relative clauses",
      }),
    ],
  },
  {
    slug: "reported-speech",
    title: L("Unit 10. Reported speech", "Розділ 10. Непряма мова"),
    goal: L("Report what people said, asked, ordered and suggested.", "Передавайте, що люди сказали, запитали, наказали й запропонували."),
    slides: [
      lecture("reported-statements", "Reported statements", "Непрямі твердження", ["say vs tell", "tense changes", "pronouns, time and place words"]),
      practice("reported-statements-practice", "She said that…", "She said that…", ["rewrite", "table"], "backshift and time words"),
      lecture("reported-questions", "Reported questions", "Непрямі запитання", ["if/whether", "question words", "word order"]),
      practice("reported-questions-practice", "He asked me…", "He asked me…", ["rewrite", "unscramble"], "reported questions"),
      lecture("reported-commands", "Commands, requests and suggestions", "Накази, прохання та пропозиції", ["tell/order + to-infinitive", "ask/beg + to-infinitive", "suggest + -ing / that"]),
      practice("reported-commands-practice", "He told us to…", "He told us to…", ["cloze", "rewrite"], "introductory verbs and patterns"),
      lecture("introductory-verbs", "Introductory verbs", "Вступні дієслова", ["agree, refuse, promise, offer, advise, warn, accuse, apologise…", "their patterns"]),
      practice("introductory-verbs-practice", "agree, refuse, promise…", "agree, refuse, promise…", ["match", "key-word"], "choosing the reporting verb"),
      ...unitEnd("u10", {
        phrasal: "give",
        prepositions: "reporting verbs + prepositions: accuse of, apologise for, insist on…",
        speaking: ["Speaking: pass it on", "Мовлення: перекажіть", "reporting a conversation"],
        writing: ["Writing: a report of a conversation", "Письмо: переказ розмови", "a report in reported speech"],
        quiz: "reported speech",
      }),
      progressTest("progress-test-5", "units 9–10", "розділи 9–10"),
    ],
  },
  {
    slug: "causative",
    title: L("Unit 11. Have something done", "Розділ 11. Have something done"),
    goal: L("Talk about things other people do for you.", "Говоріть про те, що інші роблять для вас."),
    slides: [
      lecture("causative-form", "have something done", "have something done", ["form in every tense", "get something done", "have sb do / get sb to do", "unpleasant experiences: he had his car stolen"]),
      practice("causative-practice", "I'm having my hair cut", "I'm having my hair cut", ["prompts", "rewrite"], "services and experiences"),
      practice("causative-review", "Causative: mixed", "Каузатив: суміш", ["unscramble", "find-error", "key-word"], "word order and tense"),
      ...unitEnd("u11", {
        phrasal: "go",
        prepositions: "prepositions with services: at the hairdresser's, for repair…",
        speaking: ["Speaking: getting things done", "Мовлення: замовляємо послуги", "arranging services"],
        writing: ["Writing: a moving-day plan", "Письмо: план переїзду", "what you will have done and by whom"],
        quiz: "the causative",
      }),
    ],
  },
  {
    slug: "nouns-articles",
    title: L("Unit 12. Nouns and articles", "Розділ 12. Іменники та артиклі"),
    goal: L("Count what can be counted and choose a, an, the or nothing.", "Рахуйте злічуване й обирайте a, an, the або нічого."),
    slides: [
      lecture("countable-uncountable", "Countable and uncountable nouns", "Злічувані та незлічувані іменники", ["plural forms", "uncountable nouns and partitives (a piece of, a loaf of)", "nouns with two meanings"]),
      practice("countable-practice", "a piece of advice", "a piece of advice", ["sort", "match"], "countable vs uncountable; partitives"),
      lecture("compound-agreement", "Compound nouns and agreement", "Складні іменники та узгодження", ["compound nouns and their plurals", "singular and plural verbs: news, police, the team…"]),
      practice("agreement-practice", "is or are?", "is чи are?", ["pick-word", "table"], "agreement and compound plurals"),
      lecture("articles", "a, an, the and no article", "a, an, the і нульовий артикль", ["first and second mention", "unique things, places, meals, institutions", "geographical names"]),
      practice("articles-practice", "Articles", "Артиклі", ["cloze", "find-error"], "articles in a text"),
      ...unitEnd("u12", {
        phrasal: "keep",
        prepositions: "fixed phrases with and without the: at home, in the morning, by car…",
        speaking: ["Speaking: what's in the fridge?", "Мовлення: що в холодильнику?", "quantities and shopping"],
        writing: ["Writing: a recipe", "Письмо: рецепт", "quantities and articles"],
        quiz: "nouns and articles",
      }),
      progressTest("progress-test-6", "units 11–12", "розділи 11–12"),
    ],
  },
  {
    slug: "revision-3",
    title: L("Revision 3 (units 1–12)", "Повторення 3 (розділи 1–12)"),
    goal: L("Everything so far, with relatives, reported speech and articles added.", "Усе вивчене, разом із відносними, непрямою мовою та артиклями."),
    slides: [
      practice("revision-3-grammar", "Grammar together", "Граматика разом", ["cloze", "multiple-choice"], "units 1–12 in context"),
      practice("revision-3-words", "Prepositions and phrasal verbs", "Прийменники та фразові дієслова", ["word-bank", "match"], "words of units 9–12"),
      practice("revision-3-transformations", "In other words", "Іншими словами", ["key-word", "rewrite"], "transformations of units 1–12"),
      quiz("revision-3-quiz", "Revision quiz", "Тест на повторення", "units 1–12"),
    ],
  },
  {
    slug: "adjectives-adverbs",
    title: L("Unit 13. Adjectives, adverbs and comparisons", "Розділ 13. Прикметники, прислівники та порівняння"),
    goal: L("Describe and compare people, things and actions.", "Описуйте й порівнюйте людей, речі та дії."),
    slides: [
      lecture("adjective-order", "Adjectives: order and form", "Прикметники: порядок і форма", ["order of adjectives", "-ed and -ing adjectives", "adjectives after linking verbs"]),
      practice("adjective-order-practice", "A lovely old wooden table", "A lovely old wooden table", ["unscramble", "sort"], "order of adjectives"),
      lecture("adverbs", "Adverbs", "Прислівники", ["forming adverbs", "hard/hardly, late/lately…", "position of adverbs"]),
      practice("adverbs-practice", "Adjective or adverb?", "Прикметник чи прислівник?", ["pick-word", "insert-word"], "adjective vs adverb; position"),
      lecture("comparisons", "Comparisons", "Порівняння", ["comparative and superlative forms", "as…as, not so…as, the…the…", "much, far, a bit + comparative"]),
      practice("comparisons-practice", "Comparisons", "Порівняння", ["table", "prompts", "key-word"], "forms and comparing from a card"),
      ...unitEnd("u13", {
        phrasal: "look",
        prepositions: "adjectives + prepositions of comparison: similar to, different from, superior to…",
        speaking: ["Speaking: which is better?", "Мовлення: що краще?", "comparing and choosing"],
        writing: ["Writing: a review", "Письмо: відгук", "describing and comparing two places or products"],
        quiz: "adjectives, adverbs and comparisons",
      }),
    ],
  },
  {
    slug: "pronouns-quantifiers",
    title: L("Unit 14. Pronouns, possessives and quantifiers", "Розділ 14. Займенники, присвійні форми та кількісні слова"),
    goal: L("Refer to people and things and say how many or how much.", "Посилайтеся на людей і речі та кажіть, скільки їх."),
    slides: [
      lecture("pronouns-possessives", "Pronouns and possessives", "Займенники та присвійні форми", ["subject, object, reflexive pronouns", "possessive adjectives and pronouns", "'s, of and double possessive"]),
      practice("pronouns-practice", "mine, myself, each other", "mine, myself, each other", ["cloze", "pick-word"], "pronouns and possessives"),
      lecture("demonstratives-quantifiers", "Demonstratives and quantifiers", "Вказівні та кількісні слова", ["this, that, these, those", "some, any, no, every and compounds", "much, many, a lot of, (a) few, (a) little", "both, either, neither, all, none, each"]),
      practice("quantifiers-practice", "much, many, few, little", "much, many, few, little", ["word-bank", "sort", "find-error"], "quantifiers with countable and uncountable nouns"),
      ...unitEnd("u14", {
        phrasal: "make",
        prepositions: "quantity phrases: a number of, plenty of, none of…",
        speaking: ["Speaking: our town in numbers", "Мовлення: наше місто в цифрах", "quantities and comparisons"],
        writing: ["Writing: survey results", "Письмо: результати опитування", "reporting a survey with quantifiers"],
        quiz: "pronouns and quantifiers",
      }),
      progressTest("progress-test-7", "units 13–14", "розділи 13–14"),
    ],
  },
  {
    slug: "questions",
    title: L("Unit 15. Questions", "Розділ 15. Запитання"),
    goal: L("Ask every kind of question, directly and politely.", "Ставте запитання будь-якого типу, прямо й увічливо."),
    slides: [
      lecture("question-forms", "Yes/no, negative and wh- questions", "Загальні, заперечні та спеціальні запитання", ["word order and auxiliaries", "negative questions", "question words"]),
      practice("question-forms-practice", "Make the question", "Складіть запитання", ["unscramble", "prompts"], "word order in questions"),
      lecture("subject-object-indirect", "Subject, object and indirect questions", "Запитання до підмета, додатка та непрямі", ["who called? vs who did you call?", "Do you know where…? Could you tell me if…?"]),
      practice("subject-object-practice", "Who saw whom?", "Хто кого бачив?", ["rewrite", "pick-word"], "subject and object questions; indirect questions"),
      lecture("question-tags", "Question tags", "Розділові запитання", ["tags after positive and negative sentences", "special tags: I am, let's, imperatives"]),
      practice("question-tags-practice", "…, isn't it?", "…, isn't it?", ["cloze", "dictation"], "question tags and their intonation"),
      ...unitEnd("u15", {
        phrasal: "put",
        prepositions: "questions ending in prepositions: Who are you waiting for?",
        speaking: ["Speaking: the interview", "Мовлення: співбесіда", "asking and answering interview questions"],
        writing: ["Writing: an interview", "Письмо: інтерв'ю", "questions for an interview, direct and indirect"],
        quiz: "question forms",
      }),
    ],
  },
  {
    slug: "prepositions-linking",
    title: L("Unit 16. Prepositions and linking words", "Розділ 16. Прийменники та сполучні слова"),
    goal: L("Place things in space and time and link your ideas.", "Розміщуйте речі в просторі й часі та поєднуйте думки."),
    slides: [
      lecture("prepositions-place-movement", "Prepositions of place and movement", "Прийменники місця та руху", ["in, on, at, above, below, between, opposite…", "into, out of, through, across, along, towards…"]),
      practice("place-movement-practice", "Where is it? Where is it going?", "Де це? Куди рухається?", ["word-bank", "prompts"], "describing a picture and a route"),
      lecture("prepositions-time", "Prepositions of time", "Прийменники часу", ["in, on, at", "for, during, while", "by, until"]),
      practice("time-prepositions-practice", "in, on, at", "in, on, at", ["sort", "cloze"], "prepositions of time"),
      lecture("linking-words", "Linking words", "Сполучні слова", ["adding, contrasting, giving reasons and results, sequencing", "and, but, however, moreover, therefore, firstly, finally…"]),
      practice("linking-words-practice", "however, therefore, moreover", "however, therefore, moreover", ["word-bank", "pick-word", "match"], "choosing linkers in a text"),
      ...unitEnd("u16", {
        phrasal: "take",
        prepositions: "phrases with prepositions: by chance, on purpose, in time / on time…",
        speaking: ["Speaking: giving directions", "Мовлення: як пройти", "asking for and giving directions"],
        writing: ["Writing: an essay with linkers", "Письмо: есе зі сполучними словами", "an opinion essay with linking words"],
        quiz: "prepositions and linking words",
      }),
      progressTest("progress-test-8", "units 15–16", "розділи 15–16"),
    ],
  },
  {
    slug: "revision-4",
    title: L("Revision 4 and final test", "Повторення 4 та підсумковий тест"),
    goal: L("Check the whole course.", "Перевірте весь курс."),
    slides: [
      practice("revision-4-grammar", "Grammar together", "Граматика разом", ["cloze", "multiple-choice"], "units 1–16 in context"),
      practice("revision-4-words", "Prepositions and phrasal verbs", "Прийменники та фразові дієслова", ["word-bank", "match"], "words of units 13–16"),
      practice("revision-4-transformations", "In other words", "Іншими словами", ["key-word", "rewrite", "find-error"], "transformations of the whole course"),
      practice("final-test", "Final test", "Підсумковий тест", ["multiple-choice", "cloze", "key-word", "find-error"], "the whole course, without hints"),
      quiz("revision-4-quiz", "Revision quiz", "Тест на повторення", "units 1–16"),
    ],
  },
  {
    slug: "reference",
    title: L("Reference: irregular verbs", "Довідник: неправильні дієслова"),
    goal: L("Learn the irregular verbs by heart, in drills you can repeat.", "Вивчіть неправильні дієслова напам'ять у вправах, які можна повторювати."),
    slides: [
      lecture("irregular-verbs-list", "Irregular verbs", "Неправильні дієслова", ["the list of irregular verbs in groups that change alike (cut-cut-cut, sing-sang-sung…)"]),
      practice("irregular-verbs-a-f", "Irregular verbs: be – fly", "Неправильні дієслова: be – fly", ["table", "dictation"], "irregular verbs, first part"),
      practice("irregular-verbs-f-r", "Irregular verbs: forbid – rise", "Неправильні дієслова: forbid – rise", ["table", "dictation"], "irregular verbs, second part"),
      practice("irregular-verbs-r-w", "Irregular verbs: run – write", "Неправильні дієслова: run – write", ["table", "dictation"], "irregular verbs, third part"),
    ],
  },
];
