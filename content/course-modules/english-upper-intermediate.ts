import { upperRevision4Module, upperReferenceModule } from "./english-upper-modules/revision-4-reference";
import { tensesModule, upperStartModule } from "./english-upper-modules/u01-tenses";
import { infinitiveIngUpperModule } from "./english-upper-modules/u02-infinitive-ing";
import { adjectivesUpperModule, upperRevision1Module } from "./english-upper-modules/u03-adjectives";
import { nounsUpperModule } from "./english-upper-modules/u04-nouns";
import { modalsUpperModule } from "./english-upper-modules/u05-modals";
import { passiveUpperModule, upperRevision2Module } from "./english-upper-modules/u06-passive";
import { reportedUpperModule } from "./english-upper-modules/u07-reported";
import { emphasisModule } from "./english-upper-modules/u08-emphasis";
import { conditionalsUpperModule, upperRevision3Module } from "./english-upper-modules/u09-conditionals";
import { clausesUpperModule } from "./english-upper-modules/u10-clauses";
import { pronounsUpperModule } from "./english-upper-modules/u11-pronouns";
import { questionsUpperModule } from "./english-upper-modules/u12-questions";
import type { ModuleDef } from "./types";

/**
 * The "English Grammar: Upper-Intermediate" course: twelve units of B2 grammar with a revision module after
 * every three and a progress test after every two, in the order of ./english-upper-modules/plan.ts. Modules
 * are built from the plan (./english-modules/shared.ts → planned). Slide texts live in
 * content/course-modules/english-upper-intermediate/<slug>.<en|uk>.md; exercises are played and checked in
 * the learner's browser (src/lib/english). All exercises and texts are original.
 */
export const englishUpperModules: ModuleDef[] = [
  upperStartModule,
  tensesModule,
  infinitiveIngUpperModule,
  adjectivesUpperModule,
  upperRevision1Module,
  nounsUpperModule,
  modalsUpperModule,
  passiveUpperModule,
  upperRevision2Module,
  reportedUpperModule,
  emphasisModule,
  conditionalsUpperModule,
  upperRevision3Module,
  clausesUpperModule,
  pronounsUpperModule,
  questionsUpperModule,
  upperRevision4Module,
  upperReferenceModule,
];
