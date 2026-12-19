import type { CourseContent } from "../../courses";
import { learning } from "./s01-learning";
import { world } from "./s02-world";
import { people } from "./s03-people";
import { dailyLife } from "./s04-daily-life";
import { foodTownTravel } from "./s05-food-town-travel";
import { education } from "./s06-education";
import { work } from "./s07-work";
import { leisure } from "./s08-leisure";
import { tourism } from "./s09-tourism";
import { communication } from "./s10-communication";
import { socialIssues } from "./s11-social-issues";
import { concepts } from "./s12-concepts";
import { functional } from "./s13-functional";
import { wordFormation } from "./s14-word-formation";
import { phraseBuilding } from "./s15-phrase-building";
import { keyVerbs } from "./s16-key-verbs";
import { wordsGrammar } from "./s17-words-grammar";
import { linking } from "./s18-linking";
import { style } from "./s19-style";
import type { VocabSection } from "./shared";

/**
 * "English Vocabulary: Pre-Intermediate and Intermediate (A2–B1)": 100 topic units in the order of a classic
 * vocabulary book's syllabus, grouped into its sections. Every unit has a lecture (the words with meanings,
 * translations and examples) and a practice; every section ends with "Over to you" writing and a quiz.
 * All meanings, examples and exercises are original. Built by ../english-vocabulary.ts.
 */
export const vocabularySections: VocabSection[] = [
  learning,
  world,
  people,
  dailyLife,
  foodTownTravel,
  education,
  work,
  leisure,
  tourism,
  communication,
  socialIssues,
  concepts,
  functional,
  wordFormation,
  phraseBuilding,
  keyVerbs,
  wordsGrammar,
  linking,
  style,
];

export const englishVocabularyCourse: CourseContent = {
  slug: "english-vocabulary",
  title: { en: "English Vocabulary: Pre-Intermediate and Intermediate (A2–B1)", uk: "Лексика англійської: Pre-Intermediate та Intermediate (A2–B1)" },
  summary: {
    en: "Nearly 1,800 everyday words and phrases in 100 short units: how to learn vocabulary, the world around you, people, daily life, study, work, leisure, travel, technology and social issues, then the words that hold English together: functional phrases, word formation, collocations, phrasal verbs, key verbs like make, do, get and go, linking words and formal and informal style. Every unit gives each word its meaning, a Ukrainian translation and an example, then practises it in matching, word banks and choices; every section ends with a writing task about your own life and a quiz.",
    uk: "Майже 1800 повсякденних слів і виразів у 100 коротких розділах: як вивчати слова, світ навколо, люди, щоденне життя, навчання, робота, дозвілля, подорожі, технології та суспільні проблеми, а далі слова, що тримають англійську разом: функціональні фрази, словотвір, колокації, фразові дієслова, ключові дієслова make, do, get і go, сполучні слова, офіційний і розмовний стиль. Кожен розділ дає значення слова, переклад українською та приклад, а тоді відпрацьовує його у вправах на відповідність, банках слів і виборі; кожна тема завершується письмовим завданням про ваше життя та тестом.",
  },
  topics: [
    { en: "Learning vocabulary, notebooks and dictionaries", uk: "Як вивчати слова, словниковий зошит і словники" },
    { en: "The world around us, people, feelings and family", uk: "Світ навколо, люди, почуття та родина" },
    { en: "Daily life: home, money, health, clothes, food, towns and transport", uk: "Щоденне життя: дім, гроші, здоров'я, одяг, їжа, міста й транспорт" },
    { en: "Education, work and business", uk: "Освіта, робота та бізнес" },
    { en: "Leisure, tourism, media and technology", uk: "Дозвілля, туризм, медіа та технології" },
    { en: "Social issues and concepts: time, numbers, size and materials", uk: "Суспільні проблеми та поняття: час, числа, розмір і матеріали" },
    { en: "Functional language, word formation, collocations and phrasal verbs", uk: "Функціональна мова, словотвір, колокації та фразові дієслова" },
    { en: "Key verbs, words and grammar, linking words, style and register", uk: "Ключові дієслова, слова й граматика, сполучні слова, стиль і регістр" },
  ],
};
