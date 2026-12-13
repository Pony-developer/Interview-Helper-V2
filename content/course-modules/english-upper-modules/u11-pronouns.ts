import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("pronouns-quantifiers", englishUpperPlan);

export const pronounsUpperModule = P.module([
  P.lecture("pronouns-upper"),
  P.practice("pronouns-upper-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Fill in the gaps with a suitable pronoun or possessive.",
        layout: "lines",
        text: [
          "Help [[yourself|yourselves]] to some cake!",
          "They blamed [[each other|one another]] for the accident.",
          "I don't like this shirt. Have you got a blue [[one]]?",
          "[[It]] is said that the castle is haunted.",
          "[[There]] are three ways to solve the problem.",
          "That umbrella isn't mine – it's [[hers|his|theirs|yours]].",
          "He cut [[himself]] while he was shaving.",
          "A friend of [[mine|ours|his|hers]] is coming to stay.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct option.",
        layout: "lines",
        text: [
          "I need to relax [[myself/*–]] after work.",
          "The company has changed [[*its/it's]] logo.",
          "[[*It/There]] is a long way to the station.",
          "Can I borrow [[your/*yours]] pen? Mine has run out.",
          "We enjoyed [[*ourselves/us]] at the party.",
          "The [[*children's/childrens']] toys were everywhere.",
          "I prefer [[these/*those]] shoes over there to these ones.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("quantifiers-upper"),
  P.practice("quantifiers-upper-practice", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        text: [
          "Hardly [[anyone]] came to the meeting.",
          "We've got [[plenty]] of time, so don't rush.",
          "There's [[little]] point in complaining now.",
          "I've read [[both]] of her novels, and I loved them.",
          "[[Neither]] of the twins wanted to go first.",
          "[[None]] of the passengers was injured.",
          "[[Each]] student must bring their own laptop.",
          "She spent the [[whole]] day in bed.",
        ].join("\n"),
        extra: ["every", "many"],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "Every students has a locker.", answers: ["Every student has a locker.", "All students have a locker.", "All the students have lockers."] },
          { sentence: "There aren't some apples left.", answers: ["There aren't any apples left.", "There are no apples left."] },
          { sentence: "I have a few money, so I can lend you some.", answers: ["I have a little money, so I can lend you some."] },
          { sentence: "Neither of my brothers likes football." },
          { sentence: "All of students passed.", answers: ["All of the students passed.", "All the students passed.", "All students passed."] },
          { sentence: "Most of people enjoy music.", answers: ["Most people enjoy music."] },
          { sentence: "There were too much cars on the road.", answers: ["There were too many cars on the road."] },
        ],
      },
    ],
  }),
  P.lecture("u11-words"),
  P.practice("u11-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "A large number [[of]] complaints have been received.",
          "A great [[deal]] of money was wasted.",
          "The [[majority]] of voters supported the plan.",
          "[[Each]] of the rooms has a balcony.",
          "A couple [[of]] people were late.",
          "Plenty [[of]] tickets are still available.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct verb.",
        layout: "lines",
        text: [
          "A number of people [[*have/has]] asked about it.",
          "The number of students [[*has/have]] doubled.",
          "None of the money [[*was/were]] found.",
          "Each of the players [[*has/have]] a number.",
          "Both of them [[*are/is]] engineers.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u11-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "give away", right: "give for free; reveal (a secret)" },
          { left: "give in", right: "surrender; hand in" },
          { left: "give off", right: "send out (smell, heat, light)" },
          { left: "give out", right: "distribute; stop working (machines, strength)" },
          { left: "give up", right: "stop (a habit); stop trying" },
          { left: "give back", right: "return" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "Don't give [[away]] the ending of the film!",
          "After hours of arguing, he finally gave [[in]].",
          "The old heater gives [[off]] a strange smell.",
          "Volunteers were giving [[out]] leaflets in the street.",
          "She gave [[up]] sugar for a month.",
          "Please give [[back]] the books by Friday.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u11-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "The [[majority::MAJOR]] of people prefer to shop online.",
          "Only a [[minority::MINOR]] of members voted against the plan.",
          "The survey found a [[significant::SIGNIFY]] number of unhappy customers.",
          "She lives [[independently::DEPEND]] and does everything herself.",
          "The [[quantity::QUANTIFY]] of waste has fallen this year.",
          "We received [[countless::COUNT]] messages of support.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u11-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "I enjoyed very much the concert.", answers: ["I enjoyed the concert very much."] },
          { sentence: "She gave me a lot of useful informations.", answers: ["She gave me a lot of useful information."] },
          { sentence: "Each of the students have a laptop.", answers: ["Each of the students has a laptop."] },
          { sentence: "This book is my.", answers: ["This book is mine."] },
          { sentence: "We met ourselves at the station.", answers: ["We met at the station.", "We met each other at the station."] },
          { sentence: "I don't have any time left." },
          { sentence: "Both of them is French.", answers: ["Both of them are French."] },
        ],
      },
    ],
  }),
  P.practice("u11-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Tom didn't come and Sam didn't come either.", keyword: "neither", before: "", after: "came.", answers: ["Neither Tom nor Sam"] },
          { source: "There isn't much milk in the fridge.", keyword: "little", before: "There's", after: "in the fridge.", answers: ["very little milk", "only a little milk", "little milk"] },
          { source: "Nobody in the class failed the test.", keyword: "all", before: "The students", after: "the test.", answers: ["all passed"] },
          { source: "She designed the dress without any help.", keyword: "herself", before: "She designed the dress", after: ".", answers: ["by herself", "all by herself"] },
          { source: "Most of the guests left before midnight, but not Ann.", keyword: "apart", before: "Everyone left before midnight", after: "Ann.", answers: ["apart from"] },
        ],
      },
    ],
  }),
  P.practice("u11-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You ran a survey of your colleagues. Report the results as B, using quantifiers.",
        roles: ["Manager", "You"],
        turns: [
          { role: 0, text: "So, how many people want to work from home?" },
          { role: 1, cue: "(the majority / want / at least two days a week)", answers: ["The majority want at least two days a week", "The majority wants at least two days a week", "The majority of people want at least two days a week"] },
          { role: 0, text: "And did anyone want to work from home every day?" },
          { role: 1, cue: "(very few / and none / of the managers)", answers: ["Very few, and none of the managers", "Very few people, and none of the managers"] },
          { role: 0, text: "What about the office itself?" },
          { role: 1, cue: "(almost everyone / say / it's too noisy)", answers: ["Almost everyone says it's too noisy", "Almost everyone said it was too noisy", "Almost everyone says it is too noisy"] },
        ],
      },
    ],
  }),
  P.practice("u11-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a short report on a survey about how people in your town travel to work.",
        brief: "Report the results with a range of quantifiers (most of, a few, hardly any, the majority of, none of, both, neither…).\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "of", label: "quantifier + of (most of, none of, a few of, the majority of…)", pattern: "\\b(most|none|all|some|many|few|both|neither|either|each|majority|minority|half)\\s+of\\b", min: 3 },
          { id: "few-little", label: "few / a few / little / a little / hardly any", pattern: "\\b(a few|few|a little|little|hardly any)\\b" },
          { id: "number", label: "a number of / the number of / a great deal of / plenty of", pattern: "\\b(a (large |small |great )?number of|the number of|a great deal of|plenty of)\\b" },
        ],
        model: "How do people in Greenfield travel to work?\n\nWe asked 200 residents how they get to work. The majority of them still travel by car, although the number of drivers has fallen since last year. A large number of younger people now cycle, and a few of them use electric scooters.\n\nHardly any residents walk to work, mainly because most of the offices are outside the town centre. Buses are not very popular either: only a small minority of the people we asked use them regularly, and none of them were satisfied with the timetable.\n\nInterestingly, both of the town's biggest employers now offer free bike parking, and neither of them has enough car parking spaces. Each of these changes seems to encourage people to leave their cars at home.\n\nIn conclusion, a great deal of progress has been made, but plenty of work remains.",
      },
    ],
  }),
  P.quiz("u11-quiz", [
    qe("reflexive", "Which verb is NOT normally used with a reflexive pronoun?", "Яке дієслово зазвичай НЕ вживається зі зворотним займенником?", ["hurt", "enjoy", "relax", "cut"], "c"),
    qe("its", "Which is correct?", "Що правильно?", ["The dog wagged it's tail.", "The dog wagged its tail.", "The dog wagged its' tail.", "The dog wagged it tail."], "b"),
    qe("few", "'Few people came' suggests…", "'Few people came' означає…", ["enough people came", "disappointingly few people came", "nobody came", "many people came"], "b"),
    qe("number", "Which is correct?", "Що правильно?", ["The number of cars are rising.", "The number of cars is rising.", "A number of cars is rising.", "Number of cars is rising."], "b"),
    qe("each-every", "Which is correct?", "Що правильно?", ["Every of the students passed.", "Each of the students passed.", "Every the students passed.", "Each students passed."], "b"),
  ]),
]);
