import { pastFormsModule } from "./english-modules/u02-past-forms";
import { futureFormsModule } from "./english-modules/u03-future-forms";
import { infinitiveIngModule, revision1Module } from "./english-modules/u04-infinitive-ing";
import { modalVerbsModule } from "./english-modules/u05-modal-verbs";
import { passiveModule } from "./english-modules/u06-passive";
import { clausesModule } from "./english-modules/u07-clauses";
import { conditionalsModule, revision2Module } from "./english-modules/u08-conditionals";
import { relativesModule } from "./english-modules/u09-relatives";
import { reportedSpeechModule } from "./english-modules/u10-reported-speech";
import { causativeModule, nounsArticlesModule, revision3Module } from "./english-modules/u11-u12";
import { adjectivesAdverbsModule, pronounsQuantifiersModule } from "./english-modules/u13-u14";
import { prepositionsLinkingModule, questionsModule } from "./english-modules/u15-u16";
import { referenceModule, revision4Module } from "./english-modules/revision-4-reference";
import { startModule } from "./english-modules/start";
import { presentFormsModule } from "./english-modules/u01-present-forms";
import type { ModuleDef } from "./types";

/**
 * The "English Grammar: Intermediate" course: sixteen units of B1–B2 grammar with a revision module after
 * every four units and a progress test after every two, in the order of ./english-modules/plan.ts. Every
 * module is built from the plan (./english-modules/shared.ts → planned), so a slide can't go missing or
 * change its playgrounds silently. Lecture and task texts live in
 * content/course-modules/english-intermediate/<slug>.<en|uk>.md; the exercises are played and checked in
 * the learner's browser (src/lib/english). All exercises and texts are original.
 */
export const englishIntermediateModules: ModuleDef[] = [
  startModule,
  presentFormsModule,
  pastFormsModule,
  futureFormsModule,
  infinitiveIngModule,
  revision1Module,
  modalVerbsModule,
  passiveModule,
  clausesModule,
  conditionalsModule,
  revision2Module,
  relativesModule,
  reportedSpeechModule,
  causativeModule,
  nounsArticlesModule,
  revision3Module,
  adjectivesAdverbsModule,
  pronounsQuantifiersModule,
  questionsModule,
  prepositionsLinkingModule,
  revision4Module,
  referenceModule,
];
