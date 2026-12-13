import type { CourseContent } from "../../courses";
import { L, lecture, practice, quiz, type PlannedModule, type PlannedSlide } from "../english-modules/plan";

/**
 * The structure of "English Grammar: Upper-Intermediate". It follows the syllabus of a classic
 * upper-intermediate (B2) grammar book: twelve units, a revision module after every three and a progress test
 * after every two. Every unit presents its grammar (lectures), practises it in exercises of the right kind,
 * then works on the words around it — prepositions, phrasal verbs, word formation and the most common
 * mistakes — before speaking, writing and a quiz. All texts and exercises are written for this course.
 *
 * The modules are built from this plan (../english-modules/shared.ts → planned) and listed in
 * content/course-modules/english-upper-intermediate.ts; slide texts live in
 * content/course-modules/english-upper-intermediate/<slug>.<en|uk>.md. Checked by plan.test.ts.
 */

/** The end of every unit: words, word formation, common mistakes, transformations, speaking, writing, quiz. */
function unitEnd(
  u: string,
  o: { phrasal: string; prepositions: string; speaking: [string, string, string]; writing: [string, string, string]; quiz: string },
): PlannedSlide[] {
  return [
    lecture(`${u}-words`, `Prepositions and phrasal verbs with "${o.phrasal}"`, `Прийменники та фразові дієслова з «${o.phrasal}»`, [o.prepositions, `phrasal verbs with ${o.phrasal}`]),
    practice(`${u}-prepositions`, "Practice: prepositions", "Практика: прийменники", ["word-bank", "pick-word"], o.prepositions),
    practice(`${u}-phrasal-verbs`, `Practice: phrasal verbs with "${o.phrasal}"`, `Практика: фразові дієслова з «${o.phrasal}»`, ["match", "cloze"], `phrasal verbs with ${o.phrasal}`),
    practice(`${u}-word-formation`, "Word formation", "Словотвір", ["cloze"], "forming the right word from the one in capitals"),
    practice(`${u}-common-mistakes`, "Common mistakes", "Типові помилки", ["find-error"], "the mistakes learners make most with this unit's grammar"),
    practice(`${u}-in-other-words`, "In other words", "Іншими словами", ["key-word"], "key word transformations"),
    practice(`${u}-speaking`, o.speaking[0], o.speaking[1], ["dialogue"], o.speaking[2]),
    practice(`${u}-writing`, o.writing[0], o.writing[1], ["writing"], o.writing[2]),
    quiz(`${u}-quiz`, "Unit quiz", "Тест розділу", o.quiz),
  ];
}

const progressTest = (slug: string, units: string, uk: string): PlannedSlide =>
  practice(slug, `Progress test: ${units}`, `Контрольна робота: ${uk}`, ["multiple-choice", "key-word", "cloze"], `everything in ${units}, without hints`);

const revision = (n: number, units: string, uk: string, focus: string): PlannedModule => ({
  slug: `revision-${n}`,
  title: L(`Revision ${n} (units ${units})`, `Повторення ${n} (розділи ${uk})`),
  goal: L(`Bring together everything from units ${units}.`, `Поєднайте все з розділів ${uk}.`),
  slides: [
    practice(`revision-${n}-grammar`, "Grammar together", "Граматика разом", ["cloze", "multiple-choice"], focus),
    practice(`revision-${n}-words`, "Words together", "Лексика разом", ["word-bank", "match"], "prepositions, phrasal verbs and word formation"),
    practice(`revision-${n}-transformations`, "In other words", "Іншими словами", ["key-word", "find-error"], "transformations and mistakes"),
    quiz(`revision-${n}-quiz`, "Revision quiz", "Тест на повторення", `units ${units}`),
  ],
});

export const englishUpperCourse: CourseContent = {
  slug: "english-upper-intermediate",
  title: { en: "English Grammar: Upper-Intermediate (B2)", uk: "Граматика англійської: Upper-Intermediate (B2)" },
  summary: {
    en: "The grammar of confident, accurate English at B2: every tense used precisely, verb patterns, modals of deduction, the passive and causative, reported speech with the right reporting verbs, emphasis and inversion, mixed conditionals and the unreal past, complex sentences and linking words. Each unit adds word formation, phrasal verbs and the mistakes even good learners make, with exercises your browser checks, dialogues it reads aloud and listens to, and writing tasks.",
    uk: "Граматика впевненої й точної англійської рівня B2: кожен час ужитий доречно, дієслівні конструкції, модальні дієслова припущення, пасив і каузатив, непряма мова з правильними дієсловами, емфаза й інверсія, змішані умовні речення та нереальне минуле, складні речення й сполучні слова. Кожен розділ додає словотвір, фразові дієслова та помилки, яких припускаються навіть сильні учні, з вправами, які перевіряє браузер, діалогами, які він читає вголос і слухає, та завданнями з письма.",
  },
  topics: [
    { en: "All tenses side by side, with time words and state verbs", uk: "Усі часи поруч, зі словами часу та дієсловами стану" },
    { en: "Infinitives, -ing forms, participles, adjectives, adverbs and comparisons", uk: "Інфінітиви, -ing форми, дієприкметники, прикметники, прислівники та порівняння" },
    { en: "Nouns, articles and word formation", uk: "Іменники, артиклі та словотвір" },
    { en: "Modal verbs, the passive and the causative", uk: "Модальні дієслова, пасив і каузатив" },
    { en: "Reported speech, emphasis and inversion", uk: "Непряма мова, емфаза та інверсія" },
    { en: "Conditionals, wishes and the unreal past", uk: "Умовні речення, побажання та нереальне минуле" },
    { en: "Clauses, linking words, pronouns and quantifiers", uk: "Підрядні речення, сполучні слова, займенники та кількісні слова" },
    { en: "Questions, short answers and words often confused", uk: "Запитання, короткі відповіді та слова, які часто плутають" },
  ],
};

export const englishUpperPlan: PlannedModule[] = [
  {
    slug: "start",
    title: L("Start here", "Почніть звідси"),
    goal: L("See how the course works and test your level.", "Дізнайтеся, як працює курс, і перевірте свій рівень."),
    slides: [
      lecture("how-the-course-works", "How this course works", "Як побудований курс", ["unit shape", "the new sections: word formation and common mistakes", "how answers are checked"]),
      practice("placement-check", "Where are you now?", "Який у вас рівень?", ["multiple-choice", "cloze", "key-word"], "a mixed test across the whole course"),
    ],
  },
  {
    slug: "tenses",
    title: L("Unit 1. Tenses", "Розділ 1. Часи"),
    goal: L("Choose exactly the right present, past or future form.", "Обирайте саме ту теперішню, минулу чи майбутню форму, що потрібна."),
    slides: [
      lecture("present-forms-review", "Present forms in depth", "Теперішні форми детально", ["present simple and continuous, state verbs", "present perfect simple and continuous", "time words"]),
      practice("present-tenses-practice", "Present forms", "Теперішні форми", ["cloze", "pick-word"], "all four present forms in context"),
      lecture("past-forms-review", "Past forms in depth", "Минулі форми детально", ["past simple and continuous", "past perfect simple and continuous", "used to, would, be/get used to"]),
      practice("past-tenses-practice", "Past forms", "Минулі форми", ["cloze", "multiple-choice"], "narratives and habits"),
      lecture("future-forms-review", "Future forms in depth", "Майбутні форми детально", ["will, going to, present forms for the future", "future continuous, perfect and perfect continuous", "be about to, be to, time clauses"]),
      practice("future-tenses-practice", "Future forms", "Майбутні форми", ["pick-word", "prompts"], "plans, predictions and arrangements"),
      practice("time-words-practice", "Time words", "Слова часу", ["word-bank", "insert-word"], "since, for, yet, still, already, by, until, while"),
      practice("tenses-review", "All the tenses", "Усі часи", ["multiple-choice", "cloze"], "choosing among all the tenses"),
      ...unitEnd("u01", {
        phrasal: "be",
        prepositions: "prepositions of time and fixed time phrases",
        speaking: ["Speaking: then and now", "Мовлення: тоді й тепер", "talking about how your life has changed"],
        writing: ["Writing: a letter of news", "Письмо: лист із новинами", "news to a friend using a range of tenses"],
        quiz: "the tenses",
      }),
    ],
  },
  {
    slug: "infinitive-ing",
    title: L("Unit 2. Infinitive, -ing form and participles", "Розділ 2. Інфінітив, -ing форма та дієприкметники"),
    goal: L("Use every verb pattern and its forms correctly.", "Правильно вживайте всі дієслівні конструкції та їхні форми."),
    slides: [
      lecture("verb-patterns-upper", "Verb patterns and forms", "Дієслівні конструкції та форми", ["to-infinitive, bare infinitive, -ing", "perfect, continuous and passive forms", "verbs + object + infinitive"]),
      practice("verb-patterns-practice", "Verb patterns", "Дієслівні конструкції", ["sort", "cloze"], "which pattern follows which verb"),
      lecture("meaning-changes-upper", "Verbs that change meaning", "Дієслова, що змінюють значення", ["remember, forget, stop, try, regret, mean, go on, like", "see, hear, watch + infinitive or -ing"]),
      practice("meaning-changes-practice", "Same verb, different meaning", "Те саме дієслово — інше значення", ["match", "pick-word"], "meaning changes"),
      lecture("too-enough-participles-upper", "Too, enough and participle clauses", "Too, enough і дієприкметникові звороти", ["too and enough with for + object", "participle clauses: present, past and perfect"]),
      practice("too-enough-participles-practice", "Too, enough and participles", "Too, enough і дієприкметники", ["key-word", "rewrite"], "rewriting with too/enough and participle clauses"),
      ...unitEnd("u02", {
        phrasal: "hold",
        prepositions: "verbs followed by a preposition and -ing",
        speaking: ["Speaking: likes and plans", "Мовлення: вподобання та плани", "talking about habits, likes and plans with verb patterns"],
        writing: ["Writing: a letter of advice", "Письмо: лист із порадами", "advice to someone starting a new job"],
        quiz: "verb patterns",
      }),
      progressTest("progress-test-1", "units 1–2", "розділи 1–2"),
    ],
  },
  {
    slug: "adjectives-adverbs",
    title: L("Unit 3. Adjectives, adverbs and comparisons", "Розділ 3. Прикметники, прислівники та порівняння"),
    goal: L("Describe and compare precisely.", "Описуйте й порівнюйте точно."),
    slides: [
      lecture("adjectives-adverbs-upper", "Adjectives and adverbs", "Прикметники та прислівники", ["order, -ed/-ing, adjectives as nouns", "gradable and non-gradable adjectives", "adverb forms and position"]),
      practice("adjectives-adverbs-practice", "Adjectives and adverbs", "Прикметники та прислівники", ["unscramble", "pick-word"], "order, very/absolutely, adverb forms"),
      lecture("comparisons-upper", "Comparisons", "Порівняння", ["comparatives and superlatives with modifiers", "as…as patterns, twice as, the…the", "like and as"]),
      practice("comparisons-upper-practice", "Comparisons", "Порівняння", ["table", "key-word", "cloze"], "forms and structures of comparison"),
      ...unitEnd("u03", {
        phrasal: "look",
        prepositions: "adjectives followed by prepositions",
        speaking: ["Speaking: which would you choose?", "Мовлення: що б ви обрали?", "comparing options and justifying a choice"],
        writing: ["Writing: a description", "Письмо: опис", "describing a person or a place in detail"],
        quiz: "adjectives, adverbs and comparisons",
      }),
    ],
  },
  revision(1, "1–3", "1–3", "tenses, verb patterns and comparisons"),
  {
    slug: "nouns-articles",
    title: L("Unit 4. Nouns, articles and word formation", "Розділ 4. Іменники, артиклі та словотвір"),
    goal: L("Handle nouns and articles, and build new words.", "Опануйте іменники й артиклі та навчіться творити нові слова."),
    slides: [
      lecture("nouns-upper", "Nouns", "Іменники", ["countable, uncountable and both", "collective and plural-only nouns", "compound nouns and possessives"]),
      practice("nouns-upper-practice", "Nouns", "Іменники", ["sort", "pick-word"], "count, agreement and possessive forms"),
      lecture("articles-upper", "Articles", "Артиклі", ["a/an, the and no article in detail", "places, institutions, names"]),
      practice("articles-upper-practice", "Articles", "Артиклі", ["cloze", "find-error"], "articles in texts"),
      lecture("word-formation-guide", "Word formation", "Словотвір", ["suffixes that make nouns, adjectives, verbs and adverbs", "negative prefixes", "other prefixes"]),
      practice("word-formation-guide-practice", "Building words", "Творення слів", ["table", "sort"], "suffixes and prefixes"),
      ...unitEnd("u04", {
        phrasal: "pay and pull",
        prepositions: "nouns followed by prepositions",
        speaking: ["Speaking: shopping", "Мовлення: покупки", "quantities, complaints and requests in a shop"],
        writing: ["Writing: a review", "Письмо: відгук", "a review of a restaurant, a film or a product"],
        quiz: "nouns, articles and word formation",
      }),
      progressTest("progress-test-2", "units 3–4", "розділи 3–4"),
    ],
  },
  {
    slug: "modal-verbs",
    title: L("Unit 5. Modal verbs", "Розділ 5. Модальні дієслова"),
    goal: L("Express ability, obligation, advice and degrees of certainty.", "Висловлюйте здатність, обов'язок, пораду та ступінь упевненості."),
    slides: [
      lecture("modals-functions", "Ability, permission, requests, offers and suggestions", "Здатність, дозвіл, прохання, пропозиції", ["can, could, be able to, manage to", "may, might, could for permission", "requests, offers and suggestions"]),
      practice("modals-functions-practice", "Functions of modals", "Функції модальних дієслів", ["match", "dialogue"], "choosing the modal for a function"),
      lecture("modals-obligation-upper", "Obligation, necessity, advice and criticism", "Обов'язок, необхідність, порада та критика", ["must, have to, need, needn't, don't have to", "should, ought to, had better", "should have, needn't have, didn't need to"]),
      practice("modals-obligation-upper-practice", "Obligation and advice", "Обов'язок і порада", ["pick-word", "rewrite"], "rules, advice and criticism"),
      lecture("modals-certainty", "Degrees of certainty", "Ступені впевненості", ["must, can't, may, might, could, should about the present", "modal perfects about the past", "continuous modal forms"]),
      practice("modals-certainty-practice", "Deductions", "Логічні висновки", ["prompts", "key-word"], "deductions about the present and the past"),
      ...unitEnd("u05", {
        phrasal: "run",
        prepositions: "prepositions after verbs of permission and ability",
        speaking: ["Speaking: what might have happened?", "Мовлення: що могло статися?", "speculating about a mystery"],
        writing: ["Writing: rules and advice", "Письмо: правила й поради", "a leaflet of rules and advice"],
        quiz: "modal verbs",
      }),
    ],
  },
  {
    slug: "passive-causative",
    title: L("Unit 6. The passive and have something done", "Розділ 6. Пасив і have something done"),
    goal: L("Use the passive in every form and talk about services.", "Вживайте пасив у будь-якій формі й говоріть про послуги."),
    slides: [
      lecture("passive-upper", "The passive in depth", "Пасив детально", ["all tenses, infinitive and -ing", "two objects, prepositions", "it is said that / he is said to (have)"]),
      practice("passive-upper-practice", "The passive", "Пасив", ["table", "rewrite"], "forms and transformations"),
      lecture("causative-upper", "Have something done", "Have something done", ["have/get something done in all tenses", "have somebody do, get somebody to do", "unpleasant experiences"]),
      practice("causative-upper-practice", "The causative", "Каузатив", ["prompts", "key-word"], "services and experiences"),
      practice("passive-in-context-upper", "The passive in texts", "Пасив у текстах", ["cloze", "unscramble"], "reports and processes"),
      ...unitEnd("u06", {
        phrasal: "set",
        prepositions: "by, with and other prepositions in passive sentences",
        speaking: ["Speaking: getting things done", "Мовлення: замовляємо послуги", "arranging repairs and services"],
        writing: ["Writing: a report", "Письмо: звіт", "a news or process report using the passive"],
        quiz: "the passive and the causative",
      }),
      progressTest("progress-test-3", "units 5–6", "розділи 5–6"),
    ],
  },
  revision(2, "1–6", "1–6", "everything so far, with modals and the passive"),
  {
    slug: "reported-speech",
    title: L("Unit 7. Reported speech", "Розділ 7. Непряма мова"),
    goal: L("Report statements, questions and requests with the right reporting verb.", "Передавайте твердження, запитання й прохання з правильним дієсловом."),
    slides: [
      lecture("reported-speech-upper", "Reporting statements and questions", "Непрямі твердження та запитання", ["tense changes and when they're not needed", "time and place words", "reported questions"]),
      practice("reported-speech-upper-practice", "Reporting", "Перекажіть", ["rewrite", "table"], "statements and questions"),
      lecture("reporting-verbs", "Reporting verbs", "Дієслова мовлення", ["verbs + to-infinitive, + object + to-infinitive", "verbs + -ing, + preposition + -ing", "verbs + that-clause"]),
      practice("reporting-verbs-practice", "Reporting verbs", "Дієслова мовлення", ["match", "key-word"], "choosing and using reporting verbs"),
      practice("reported-dialogue", "Report a conversation", "Перекажіть розмову", ["cloze", "rewrite"], "a whole conversation in reported speech"),
      ...unitEnd("u07", {
        phrasal: "keep",
        prepositions: "reporting verbs followed by prepositions",
        speaking: ["Speaking: pass the message on", "Мовлення: передайте повідомлення", "reporting what people said"],
        writing: ["Writing: a report of an interview", "Письмо: звіт про інтерв'ю", "an interview reported in writing"],
        quiz: "reported speech",
      }),
    ],
  },
  {
    slug: "emphasis-inversion",
    title: L("Unit 8. Emphasis and inversion", "Розділ 8. Емфаза та інверсія"),
    goal: L("Stress what matters and sound more formal.", "Наголошуйте на важливому й говоріть формальніше."),
    slides: [
      lecture("emphasis-cleft", "Emphasis", "Емфаза", ["it is/was … that/who", "what … is/was, all, the thing", "emphatic do, does, did"]),
      practice("cleft-sentences-practice", "Cleft sentences", "Розщеплені речення", ["rewrite", "key-word"], "it-clefts and what-clefts"),
      lecture("inversion", "Inversion", "Інверсія", ["after negative and restrictive adverbials", "no sooner, hardly, not only, only then, not until, little", "so/neither and conditional inversion"]),
      practice("inversion-practice", "Inversion", "Інверсія", ["rewrite", "pick-word"], "inverted word order"),
      practice("emphasis-review", "Emphasis and inversion together", "Емфаза та інверсія разом", ["unscramble", "find-error"], "word order and mistakes"),
      ...unitEnd("u08", {
        phrasal: "make",
        prepositions: "prepositions in formal phrases",
        speaking: ["Speaking: setting the record straight", "Мовлення: розставити все на свої місця", "correcting someone politely with emphasis"],
        writing: ["Writing: a formal speech", "Письмо: офіційна промова", "a short speech using emphasis and inversion"],
        quiz: "emphasis and inversion",
      }),
      progressTest("progress-test-4", "units 7–8", "розділи 7–8"),
    ],
  },
  {
    slug: "conditionals-wishes",
    title: L("Unit 9. Conditionals, wishes and the unreal past", "Розділ 9. Умовні речення, побажання та нереальне минуле"),
    goal: L("Talk about real and imaginary situations with confidence.", "Упевнено говоріть про реальні й уявні ситуації."),
    slides: [
      lecture("conditionals-upper", "Conditionals", "Умовні речення", ["types 0–3 and mixed conditionals", "unless, provided, supposing, otherwise, but for", "inversion: were I, had I, should you"]),
      practice("conditionals-upper-practice", "Conditionals", "Умовні речення", ["cloze", "match"], "all the conditional types"),
      practice("conditionals-upper-rewrite", "Rewriting conditionals", "Перефразування умовних", ["key-word", "rewrite"], "transformations with conditionals"),
      lecture("wishes-unreal-upper", "Wishes and the unreal past", "Побажання та нереальне минуле", ["wish and if only", "would rather, had better, it's time", "as if, as though, suppose"]),
      practice("wishes-unreal-practice", "Wishes and the unreal past", "Побажання та нереальне минуле", ["prompts", "pick-word"], "wishes, regrets and preferences"),
      ...unitEnd("u09", {
        phrasal: "stand",
        prepositions: "phrases with in, on and at",
        speaking: ["Speaking: what if…?", "Мовлення: а що, якби…?", "imaginary situations and regrets"],
        writing: ["Writing: a letter of regret", "Письмо: лист жалю", "a decision you regret and its consequences"],
        quiz: "conditionals and wishes",
      }),
    ],
  },
  revision(3, "1–9", "1–9", "everything so far, with reported speech, inversion and conditionals"),
  {
    slug: "clauses-linking",
    title: L("Unit 10. Clauses and linking words", "Розділ 10. Підрядні речення та сполучні слова"),
    goal: L("Build complex sentences and connect ideas.", "Будуйте складні речення й поєднуйте думки."),
    slides: [
      lecture("relative-clauses-upper", "Relative clauses", "Відносні підрядні речення", ["defining and non-defining", "prepositions, whose, which for a whole clause", "reduced relative clauses"]),
      practice("relative-clauses-upper-practice", "Relative clauses", "Відносні речення", ["rewrite", "word-bank"], "joining and completing"),
      lecture("adverbial-clauses", "Clauses of time, purpose, result, reason and concession", "Підрядні часу, мети, наслідку, причини та допусту", ["time and purpose", "result and reason", "concession: although, however, whereas, while, much as"]),
      practice("adverbial-clauses-practice", "Clauses", "Підрядні речення", ["pick-word", "key-word"], "choosing the conjunction"),
      lecture("linking-words-upper", "Linking words", "Сполучні слова", ["addition, contrast, cause, effect, examples", "listing, summarising, exception"]),
      practice("linking-words-upper-practice", "Linking words", "Сполучні слова", ["match", "word-bank"], "linking words in a text"),
      ...unitEnd("u10", {
        phrasal: "go",
        prepositions: "prepositions of cause, purpose and concession",
        speaking: ["Speaking: agree or disagree?", "Мовлення: згодні чи ні?", "giving and supporting opinions"],
        writing: ["Writing: an opinion essay", "Письмо: есе-думка", "a structured essay with linking words"],
        quiz: "clauses and linking words",
      }),
      progressTest("progress-test-5", "units 9–10", "розділи 9–10"),
    ],
  },
  {
    slug: "pronouns-quantifiers",
    title: L("Unit 11. Pronouns, possessives, demonstratives and quantifiers", "Розділ 11. Займенники, присвійні, вказівні та кількісні слова"),
    goal: L("Refer to people and things and talk about quantity precisely.", "Точно посилайтеся на людей і речі та говоріть про кількість."),
    slides: [
      lecture("pronouns-upper", "Pronouns and possessives", "Займенники та присвійні форми", ["personal, reflexive and reciprocal pronouns", "one/ones, it and there", "possessives and demonstratives"]),
      practice("pronouns-upper-practice", "Pronouns", "Займенники", ["cloze", "pick-word"], "pronouns in context"),
      lecture("quantifiers-upper", "Quantifiers", "Кількісні слова", ["some, any, no and their compounds", "much, many, a lot of, few, little", "all, both, either, neither, none, each, every, whole"]),
      practice("quantifiers-upper-practice", "Quantifiers", "Кількісні слова", ["word-bank", "find-error"], "quantifiers and agreement"),
      ...unitEnd("u11", {
        phrasal: "give",
        prepositions: "quantity phrases with of",
        speaking: ["Speaking: a survey", "Мовлення: опитування", "asking and reporting about quantities"],
        writing: ["Writing: a survey report", "Письмо: звіт про опитування", "reporting results with quantifiers"],
        quiz: "pronouns and quantifiers",
      }),
    ],
  },
  {
    slug: "questions-confused-words",
    title: L("Unit 12. Questions, answers and words often confused", "Розділ 12. Запитання, відповіді та слова, які часто плутають"),
    goal: L("Ask and answer naturally and choose between easily confused words.", "Природно ставте запитання й відповідайте та розрізняйте слова, які легко сплутати."),
    slides: [
      lecture("questions-answers-upper", "Questions and answers", "Запитання й відповіді", ["subject, object, negative and indirect questions", "question tags and short answers", "so/neither/nor, I think so / I hope not"]),
      practice("questions-answers-upper-practice", "Questions", "Запитання", ["unscramble", "cloze"], "question forms and tags"),
      practice("short-answers-practice", "Short answers and responses", "Короткі відповіді й реакції", ["dialogue", "pick-word"], "responding naturally"),
      lecture("words-often-confused", "Words often confused", "Слова, які часто плутають", ["say, tell, speak, talk; do and make", "borrow and lend; rise and raise; lie and lay", "remember and remind; rob and steal; bring, take, fetch"]),
      practice("words-confused-practice", "Which word?", "Яке слово?", ["pick-word", "match"], "confusable words"),
      ...unitEnd("u12", {
        phrasal: "turn",
        prepositions: "expressions with do and make, and their prepositions",
        speaking: ["Speaking: the interview", "Мовлення: співбесіда", "asking and answering interview questions"],
        writing: ["Writing: a formal email", "Письмо: офіційний лист", "a formal email with questions"],
        quiz: "questions and confused words",
      }),
      progressTest("progress-test-6", "units 11–12", "розділи 11–12"),
    ],
  },
  {
    ...revision(4, "1–12", "1–12", "the whole course"),
    title: L("Revision 4 and final test", "Повторення 4 та підсумковий тест"),
    slides: [
      ...revision(4, "1–12", "1–12", "the whole course").slides.slice(0, 3),
      practice("final-test", "Final test", "Підсумковий тест", ["multiple-choice", "cloze", "key-word", "find-error"], "the whole course, without hints"),
      quiz("revision-4-quiz", "Revision quiz", "Тест на повторення", "units 1–12"),
    ],
  },
  {
    slug: "reference",
    title: L("Reference: verbs and prepositions", "Довідник: дієслова та прийменники"),
    goal: L("Drill the patterns you need every day.", "Тренуйте конструкції, потрібні щодня."),
    slides: [
      lecture("reference-patterns", "Verb patterns and dependent prepositions", "Дієслівні конструкції та залежні прийменники", ["verbs with to/-ing/that", "verbs, adjectives and nouns with prepositions", "irregular verbs to watch"]),
      practice("irregular-verbs-upper", "Irregular verbs: the tricky ones", "Неправильні дієслова: складні", ["table", "dictation"], "less common irregular verbs"),
      practice("dependent-prepositions-drill", "Dependent prepositions", "Залежні прийменники", ["word-bank", "match"], "the prepositions after verbs, adjectives and nouns"),
    ],
  },
];
