import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("passive-causative", englishUpperPlan);
const R = planned("revision-2", englishUpperPlan);

export const passiveUpperModule = P.module([
  P.lecture("passive-upper"),
  P.practice("passive-upper-practice", {
    sections: [
      {
        kind: "table",
        instructions: "Complete the passive forms of 'send the documents'.",
        columns: ["Form", "Active", "Passive"],
        rows: [
          ["present continuous", "They are sending the documents.", "The documents [[are being sent]]."],
          ["present perfect", "They have sent the documents.", "The documents [[have been sent]]."],
          ["past perfect", "They had sent the documents.", "The documents [[had been sent]]."],
          ["future perfect", "They will have sent the documents.", "The documents [[will have been sent]]."],
          ["modal", "They should send the documents.", "The documents [[should be sent]]."],
          ["modal perfect", "They must have sent the documents.", "The documents [[must have been sent]]."],
          ["infinitive", "I expect them to send the documents.", "I expect the documents [[to be sent]]."],
          ["-ing", "I remember them sending the documents.", "I remember the documents [[being sent]]."],
        ],
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences in the passive.",
        items: [
          { source: "People believe that the painting is a fake.", lead: "The painting ___ a fake.", answers: ["is believed to be"] },
          { source: "People say that he left the country last year.", lead: "He ___ the country last year.", answers: ["is said to have left"] },
          { source: "It is thought that the fire started in the kitchen.", lead: "The fire ___ in the kitchen.", answers: ["is thought to have started"] },
          { source: "Someone showed the guests their rooms.", lead: "The guests ___ their rooms.", answers: ["were shown"] },
          { source: "They will have finished the bridge by May.", lead: "The bridge ___ by May.", answers: ["will have been finished", "will have been completed"] },
          { source: "Nobody has looked after the garden for years.", lead: "The garden ___ for years.", answers: ["hasn't been looked after", "has not been looked after"] },
        ],
      },
    ],
  }),
  P.lecture("causative-upper"),
  P.practice("causative-upper-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "Say what these people had done, are having done or will have done.",
        example: "(past) Ann / her hair / cut → Ann had her hair cut.",
        items: [
          { prompt: "(past) We / the roof / repair / last month", answers: ["We had the roof repaired last month", "We got the roof repaired last month"] },
          { prompt: "(now) Tom / his eyes / test", answers: ["Tom is having his eyes tested", "Tom's having his eyes tested"] },
          { prompt: "(future) I / my car / service / next week", answers: ["I'll have my car serviced next week", "I will have my car serviced next week", "I'm going to have my car serviced next week", "I'm having my car serviced next week"] },
          { prompt: "(unpleasant, past) She / her passport / steal / in Rome", answers: ["She had her passport stolen in Rome"] },
          { prompt: "(present perfect) They / a swimming pool / build", answers: ["They've had a swimming pool built", "They have had a swimming pool built"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "A mechanic is checking my brakes.", keyword: "having", before: "I", after: ".", answers: ["am having my brakes checked", "'m having my brakes checked"] },
          { source: "I persuaded my brother to drive me to the airport.", keyword: "got", before: "I", after: "me to the airport.", answers: ["got my brother to drive"] },
          { source: "Someone stole his bike outside the station.", keyword: "had", before: "He", after: "outside the station.", answers: ["had his bike stolen"] },
          { source: "The manager made the assistant redo the report.", keyword: "had", before: "The manager", after: "the report.", answers: ["had the assistant redo"] },
        ],
      },
    ],
  }),
  P.practice("passive-in-context-upper", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct passive form.",
        layout: "text",
        text: "Paper [[was invented::invent]] in China about two thousand years ago. Today, around 400 million tonnes of it [[are produced|is produced::produce]] every year. Most paper [[is made::make]] from wood, but more and more [[is being recycled|are being recycled::recycle]]. By 2030, it [[is expected::expect]] that half of all paper [[will be made|will have been made::make]] from recycled material. Old paper [[must be sorted::must/sort]] carefully before it [[can be used::can/use]] again.",
      },
      {
        kind: "unscramble",
        instructions: "Put the words in order to make sentences from a news report.",
        items: [
          { words: ["Three", "men", "have", "been", "arrested", "after", "the", "robbery."] },
          { words: ["The", "stolen", "paintings", "are", "thought", "to", "be", "abroad."] },
          { words: ["The", "museum", "is", "being", "guarded", "day", "and", "night."] },
          { words: ["A", "reward", "will", "be", "offered", "for", "information."] },
        ],
      },
    ],
  }),
  P.lecture("u06-words"),
  P.practice("u06-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the prepositions from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "'Guernica' was painted [[by]] Picasso.",
          "The letter was opened [[with]] a knife.",
          "The pie was made [[with]] fresh apples.",
          "This bowl is made [[of]] glass.",
          "Wine is made [[from]] grapes.",
          "The book has been translated [[into]] forty languages.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "The hills were covered [[*with/by]] snow.",
          "He was hit [[*by/with]] a falling tree.",
          "The concert was attended [[*by/from]] thousands.",
          "The room was filled [[*with/of]] smoke.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u06-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "set off / set out", right: "begin a journey" },
          { left: "set up", right: "establish (a business, an organisation)" },
          { left: "set aside", right: "save for a special purpose" },
          { left: "set in", right: "(of bad weather or a problem) start and seem likely to continue" },
          { left: "set back", right: "delay progress; cost (informal)" },
        ],
        extra: ["arrange the table"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "We set [[off|out]] at dawn to avoid the traffic.",
          "She set [[up]] her own company at twenty-five.",
          "I set [[aside]] some money every month for holidays.",
          "Winter has set [[in]] early this year.",
          "The strike set the project [[back]] by two months.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u06-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "The [[construction::CONSTRUCT]] of the new stadium took three years.",
          "The building was [[officially::OFFICIAL]] opened by the mayor.",
          "Many [[improvements::IMPROVE]] have been made to the station.",
          "The suspect was arrested for [[robbery::ROB]].",
          "The [[organisers|organizers::ORGANISE]] apologised for the delay.",
          "Most of the damage was [[repairable::REPAIR]].",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u06-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "The museum was build in 1850.", answers: ["The museum was built in 1850."] },
          { sentence: "My car is repairing at the moment.", answers: ["My car is being repaired at the moment."] },
          { sentence: "I cut my hair at the hairdresser's yesterday.", answers: ["I had my hair cut at the hairdresser's yesterday.", "I got my hair cut at the hairdresser's yesterday."] },
          { sentence: "He is said to have been very rich." },
          { sentence: "The accident was happened at night.", answers: ["The accident happened at night."] },
          { sentence: "She was given a prize." },
          { sentence: "I had stolen my wallet on the bus.", answers: ["I had my wallet stolen on the bus.", "My wallet was stolen on the bus."] },
        ],
      },
    ],
  }),
  P.practice("u06-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "They are building a new hospital in the town.", keyword: "being", before: "A new hospital", after: "in the town.", answers: ["is being built"] },
          { source: "People think he is living in Spain.", keyword: "thought", before: "He", after: "in Spain.", answers: ["is thought to be living"] },
          { source: "A plumber fixed our heating last week.", keyword: "had", before: "We", after: "last week.", answers: ["had our heating fixed"] },
          { source: "You must switch off all phones.", keyword: "be", before: "All phones", after: "off.", answers: ["must be switched"] },
          { source: "Someone told me the news yesterday.", keyword: "was", before: "I", after: "yesterday.", answers: ["was told the news"] },
        ],
      },
    ],
  }),
  P.practice("u06-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You call a repair service about your broken washing machine. Answer as the customer, using the cues.",
        roles: ["Service", "You"],
        turns: [
          { role: 0, text: "Hello, QuickFix Repairs. What can we do for you?" },
          { role: 1, cue: "(want / have / my washing machine / repair)", answers: ["I'd like to have my washing machine repaired", "I want to have my washing machine repaired", "I would like to have my washing machine repaired"] },
          { role: 0, text: "What seems to be the problem?" },
          { role: 1, cue: "(it / not / be / service / for years, and now it leaks)", answers: ["It hasn't been serviced for years, and now it leaks", "It has not been serviced for years, and now it leaks"] },
          { role: 0, text: "We can send an engineer on Thursday." },
          { role: 1, cue: "(could / the old parts / take away / too?)", answers: ["Could the old parts be taken away too", "Could the old parts be taken away, too"] },
        ],
      },
    ],
  }),
  P.practice("u06-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a short report for your company newsletter about how your office was renovated.",
        brief: "Describe what was done, what is being done now and what will have been done by next month. Use a range of passive forms and have something done.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "past-passive", label: "past passive (was/were + past participle)", pattern: "\\b(was|were)\\s+(\\w+ly\\s+)?\\w+(ed|en|wn|lt|ne|ght|ung|ut|id)\\b", min: 2 },
          { id: "continuous-passive", label: "continuous passive (is/are being + past participle)", pattern: "\\b(is|are|was|were)\\s+being\\s+\\w+" },
          { id: "perfect-passive", label: "perfect passive (has/have/will have been + past participle)", pattern: "\\b(has|have|had|will have)\\s+been\\s+\\w+(ed|en|wn|lt|ne|ght|ung|ut|id)\\b" },
          { id: "causative", label: "have/get something done", pattern: "\\b(have|has|had|having|get|got)\\s+(the|our|a|an|new|its|their|all)\\s+(\\w+\\s+){0,2}\\w+(ed|en|wn|lt|ne|ght|ung|ut|id)\\b" },
        ],
        model: "Office renovation: an update\n\nOver the summer our office was completely transformed. The old carpets were removed, the walls were painted a lighter colour, and new windows were fitted throughout the building. We also had the heating system replaced, which should make the winter far more comfortable.\n\nAt the moment, the kitchen is being redesigned, and new furniture is being delivered to the meeting rooms. The work is being carried out at weekends so that nobody is disturbed.\n\nBy the end of next month, the reception area will have been rebuilt, and a quiet room will have been added on the second floor. Many of you have asked for more plants, so we are having a garden wall installed by a local company.\n\nThank you for your patience during the work!",
      },
    ],
  }),
  P.quiz("u06-quiz", [
    qe("said-to-have", "'People say he was a spy.' Which is the passive?", "'People say he was a spy.' Яка пасивна форма?", ["He is said to be a spy.", "He is said to have been a spy.", "He was said being a spy.", "He says to have been a spy."], "b"),
    qe("modal-perfect", "Which is the passive of 'They must have stolen it'?", "Яка пасивна форма речення 'They must have stolen it'?", ["It must be stolen.", "It must have been stolen.", "It must have stolen.", "It has must been stolen."], "b"),
    qe("causative", "'I'm having my car repaired.' Who is repairing it?", "'I'm having my car repaired.' Хто ремонтує?", ["I am", "Someone else", "Nobody", "The car"], "b"),
    qe("get-sb", "Which is correct?", "Що правильно?", ["I got him fix it.", "I got him to fix it.", "I got him fixing it to.", "I got to him fix."], "b"),
    qe("intransitive", "Which verb has no passive?", "Яке дієслово не має пасиву?", ["build", "happen", "give", "write"], "b"),
  ]),
  P.practice("progress-test-3", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "You ___ wear a suit – the party is informal.", options: ["mustn't", "don't have to", "can't"], answer: 1 },
          { prompt: "She ___ be at work – her coat is still here.", options: ["can't", "mustn't", "needn't"], answer: 0 },
          { prompt: "We ___ have bought so much food – nobody came!", options: ["didn't need", "needn't", "mustn't"], answer: 1 },
          { prompt: "After three attempts, he ___ to pass the test.", options: ["could", "managed", "can"], answer: 1 },
          { prompt: "You ___ have warned me! I looked stupid.", options: ["could", "must", "may"], answer: 0 },
          { prompt: "The castle is said ___ in 1200.", options: ["to build", "to have been built", "being built"], answer: 1 },
          { prompt: "My phone ___ at the moment.", options: ["is repaired", "is being repaired", "has repaired"], answer: 1 },
          { prompt: "She had her bag ___ on the train.", options: ["steal", "stolen", "stealing"], answer: 1 },
          { prompt: "I'll get my brother ___ me.", options: ["help", "to help", "helped"], answer: 1 },
          { prompt: "We set ___ at six in the morning.", options: ["up", "off", "in"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I'm sure they have left already.", keyword: "must", before: "They", after: "already.", answers: ["must have left"] },
          { source: "It wasn't necessary to wait, but we did.", keyword: "needn't", before: "We", after: ".", answers: ["needn't have waited"] },
          { source: "They are painting our house this week.", keyword: "painted", before: "Our house", after: "this week.", answers: ["is being painted"] },
          { source: "A professional photographer took our wedding photos.", keyword: "had", before: "We", after: "by a professional photographer.", answers: ["had our wedding photos taken"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "The meeting [[has been postponed::postpone]] until next week.",
          "You [[should have told|ought to have told::should/tell]] me earlier!",
          "He [[might be|may be|could be::might/be]] stuck in traffic.",
          "The windows need [[cleaning|to be cleaned::clean]].",
          "The thief is thought [[to have escaped::escape]] through the window.",
        ].join("\n"),
      },
    ],
  }),
]);

export const upperRevision2Module = R.module([
  R.practice("revision-2-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the words in brackets into the correct form.",
        layout: "text",
        text: "The old lighthouse [[was built::build]] in 1820 and [[has been restored|has recently been restored::restore]] by a local charity. Visitors [[must climb|have to climb::must/climb]] 120 steps to reach the top, so you [[had better|'d better|should::better]] wear comfortable shoes. The views are [[absolutely::ABSOLUTE]] stunning. Last year the lighthouse [[was visited::visit]] by over 50,000 people, and the charity hopes [[to have raised::raise]] enough money for a museum by 2030.",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "I've been ___ to answer your email – sorry!", options: ["meaning", "meant", "mean"], answer: 0 },
          { prompt: "The house ___ when we arrived.", options: ["was being painted", "was painting", "painted"], answer: 0 },
          { prompt: "She can't ___ the email – I sent it to the wrong address.", options: ["get", "have got", "had got"], answer: 1 },
          { prompt: "Our offices are ___ larger than theirs.", options: ["far", "very", "too"], answer: 0 },
          { prompt: "The police ___ looking for two men.", options: ["is", "are", "has"], answer: 1 },
          { prompt: "He's having a new kitchen ___.", options: ["fit", "fitted", "fitting"], answer: 1 },
        ],
      },
    ],
  }),
  R.practice("revision-2-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "We've run [[out]] of coffee.",
          "They're pulling [[down]] the old factory.",
          "She set [[up]] a charity for homeless children.",
          "I ran [[into]] my old teacher yesterday.",
          "The doctors say he'll pull [[through]].",
          "Our trip was set [[back]] by the storm.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the words with their opposites.",
        pairs: [
          { left: "legal", right: "illegal" },
          { left: "patient", right: "impatient" },
          { left: "responsible", right: "irresponsible" },
          { left: "honest", right: "dishonest" },
          { left: "likely", right: "unlikely" },
          { left: "accurate", right: "inaccurate" },
        ],
      },
    ],
  }),
  R.practice("revision-2-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Perhaps she missed the train.", keyword: "might", before: "She", after: "the train.", answers: ["might have missed"] },
          { source: "People believe that the ship sank in a storm.", keyword: "believed", before: "The ship", after: "in a storm.", answers: ["is believed to have sunk"] },
          { source: "It isn't necessary to bring your laptop.", keyword: "need", before: "You", after: "your laptop.", answers: ["don't need to bring", "needn't bring", "do not need to bring"] },
          { source: "She couldn't solve the problem.", keyword: "unable", before: "She", after: "the problem.", answers: ["was unable to solve"] },
        ],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "The news were broadcast at midnight.", answers: ["The news was broadcast at midnight."] },
          { sentence: "He mustn't have seen us – it was too dark.", answers: ["He can't have seen us – it was too dark.", "He couldn't have seen us – it was too dark."] },
          { sentence: "I'm having my teeth checked tomorrow." },
          { sentence: "The bridge was build by the Romans.", answers: ["The bridge was built by the Romans."] },
          { sentence: "She could pass the exam after three attempts.", answers: ["She managed to pass the exam after three attempts.", "She was able to pass the exam after three attempts."] },
        ],
      },
    ],
  }),
  R.quiz("revision-2-quiz", [
    qe("r1", "Which is correct?", "Що правильно?", ["The equipments are new.", "The equipment is new.", "An equipment is new.", "The equipment are new."], "b"),
    qe("r2", "'You needn't have come.' Did they come?", "'You needn't have come.' Чи вони прийшли?", ["Yes", "No", "Not yet", "We don't know"], "a"),
    qe("r3", "Which is correct?", "Що правильно?", ["It's said that he is rich.", "It says that he is rich.", "He is said being rich.", "He said to be rich."], "a"),
    qe("r4", "What is the opposite of 'regular'?", "Який антонім до 'regular'?", ["unregular", "inregular", "irregular", "disregular"], "c"),
  ]),
]);
