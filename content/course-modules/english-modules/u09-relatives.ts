import { planned, qe } from "./shared";

const P = planned("relatives");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const relativesModule = P.module([
  P.lecture("relative-pronouns"),
  P.practice("relative-pronouns-practice", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in who, which, whose, where, when or why.",
        layout: "lines",
        reuse: true,
        text: [
          "That's the woman [[who|that]] lives next door.",
          "This is the café [[where]] we first met.",
          "I've lost the book [[which|that]] you lent me.",
          "He's the boy [[whose]] father is a pilot.",
          "Do you remember the day [[when]] we moved here?",
          "That's the reason [[why]] I'm late.",
          "The car [[which|that]] he bought is very old.",
          "Is there anyone [[whose]] phone I can borrow?",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "The man [[*who/which]] fixed my car was very friendly.",
          "My laptop, [[that/*which]] I bought last year, has stopped working.",
          "The town [[which/*where]] I grew up is by the sea.",
          "The woman to [[who/*whom]] I spoke was very helpful.",
          "She's the singer [[who's/*whose]] songs I love.",
          "Everything [[*that/what]] he said was true.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("defining-non-defining"),
  P.practice("joining-with-relatives", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Join the sentences with a relative pronoun or adverb. Add commas where they are needed.",
        items: [
          { source: "I met a man. He works with my brother.", lead: "I met a man ___.", answers: ["who works with my brother", "that works with my brother"] },
          { source: "My sister lives in Rome. She is a doctor.", lead: "My sister, ___, lives in Rome.", answers: ["who is a doctor"] },
          { source: "This is the hotel. We stayed there last year.", lead: "This is the hotel ___.", answers: ["where we stayed last year", "which we stayed at last year", "that we stayed at last year", "we stayed at last year"] },
          { source: "I have a friend. Her mother is an actress.", lead: "I have a friend ___.", answers: ["whose mother is an actress"] },
          { source: "Paris is the capital of France. It has many museums.", lead: "Paris, ___, has many museums.", answers: ["which is the capital of France"] },
          { source: "The film was great. We watched it last night.", lead: "The film ___ was great.", answers: ["we watched last night", "that we watched last night", "which we watched last night"] },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "My brother, that lives in Leeds, is a teacher.", answers: ["My brother, who lives in Leeds, is a teacher."] },
          { sentence: "The house where I live in is very old.", answers: ["The house where I live is very old.", "The house which I live in is very old.", "The house that I live in is very old.", "The house I live in is very old."] },
          { sentence: "This is the man who his car was stolen.", answers: ["This is the man whose car was stolen."] },
          { sentence: "The book I'm reading is fascinating." },
          { sentence: "The people which came to the party were nice.", answers: ["The people who came to the party were nice.", "The people that came to the party were nice."] },
        ],
      },
    ],
  }),
  P.practice("relatives-definitions", {
    sections: [
      {
        kind: "match",
        instructions: "Match the words with their definitions.",
        pairs: [
          { left: "a surgeon", right: "a doctor who performs operations" },
          { left: "a library", right: "a place where you can borrow books" },
          { left: "an orphan", right: "a child whose parents have died" },
          { left: "a thermometer", right: "an instrument which measures temperature" },
          { left: "a birthday", right: "the day when you were born" },
          { left: "a landlord", right: "a person who rents a house to you" },
        ],
      },
      {
        kind: "prompts",
        instructions: "Write definitions with who, which, where or whose.",
        example: "a baker / a person / make bread → A baker is a person who makes bread.",
        items: [
          { prompt: "a dentist / a person / look after your teeth", answers: ["A dentist is a person who looks after your teeth", "A dentist is a person that looks after your teeth", "A dentist is someone who looks after your teeth"] },
          { prompt: "a fridge / a machine / keep food cold", answers: ["A fridge is a machine which keeps food cold", "A fridge is a machine that keeps food cold"] },
          { prompt: "a gym / a place / people do exercise", answers: ["A gym is a place where people do exercise"] },
          { prompt: "a widow / a woman / husband has died", answers: ["A widow is a woman whose husband has died"] },
        ],
      },
    ],
  }),
  P.lecture("u09-words"),
  P.practice("u09-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "The man to whom I was talking is my boss. = The man I was talking [[to]] is my boss.",
          "This is the house in which I was born. = This is the house I was born [[in]].",
          "The job for which she applied pays well. = The job she applied [[for]] pays well.",
          "The friend [[with]] whom I travelled speaks five languages.",
          "The topic [[about]] which we argued wasn't important.",
          "The chair on which you are sitting is two hundred years old. = The chair you're sitting [[on]] is two hundred years old.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "The woman [[*with whom/with who]] I work is French.",
          "The music [[*I listen to/to I listen]] relaxes me.",
          "The person [[*about whom/about that]] we spoke has arrived.",
          "Is this the bus [[which you were waiting/*you were waiting for]]?",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u09-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "get on (with)", right: "have a good relationship" },
          { left: "get over", right: "recover from" },
          { left: "get away", right: "escape" },
          { left: "get by", right: "manage to live with little money" },
          { left: "get round to", right: "finally find time to do something" },
        ],
        extra: ["get dressed"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "Do you get [[on]] with your neighbours?",
          "It took him weeks to get [[over]] the flu.",
          "The thief got [[away]] on a motorbike.",
          "We don't earn much, but we get [[by]].",
          "I finally got [[round to]] cleaning the garage.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u09-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I was born in that town.", keyword: "where", before: "That's the town", after: "born.", answers: ["where I was"] },
          { source: "His car was stolen. He called the police.", keyword: "whose", before: "The man", after: "stolen called the police.", answers: ["whose car was"] },
          { source: "We're waiting for a bus. It's late.", keyword: "for", before: "The bus we're", after: "is late.", answers: ["waiting for"] },
          { source: "She lent me a book. It was very good.", keyword: "which", before: "The book", after: "was very good.", answers: ["which she lent me"] },
        ],
      },
    ],
  }),
  P.practice("u09-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Play 'guess the word'. Define the words for your friend, as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "OK, your turn. Give me a clue for the first word." },
          { role: 1, cue: "(a person / fly planes)", answers: ["It's a person who flies planes", "It is a person who flies planes", "It's someone who flies planes", "A person who flies planes"] },
          { role: 0, text: "A pilot! Next one?" },
          { role: 1, cue: "(a place / you can see animals)", answers: ["It's a place where you can see animals", "It is a place where you can see animals", "A place where you can see animals"] },
          { role: 0, text: "A zoo! And the last?" },
          { role: 1, cue: "(a thing / you use to open doors)", answers: ["It's a thing which you use to open doors", "It's a thing that you use to open doors", "It's a thing you use to open doors", "A thing which you use to open doors"] },
        ],
      },
    ],
  }),
  P.practice("u09-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Describe a place that is special to you for a travel website.",
        brief: "Say where it is, who you go there with, what you can do there and why it is special. Use defining and non-defining relative clauses.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "relatives", label: "relative pronouns: who, which, that, whose", pattern: "\\b(who|which|that|whose)\\b", min: 3 },
          { id: "where-when", label: "where or when in a relative clause", pattern: "\\b(where|when)\\s+(I|we|you|people|my|the|they|he|she)\\b" },
          { id: "non-defining", label: "a non-defining clause: a comma + who/which", pattern: ",\\s*(who|which|whose|where)\\b" },
        ],
        model: "My favourite place is Hope Cove, a small fishing village which lies on the south coast of Devon. It's the place where my family has spent every summer since I was a baby.\n\nThe village, which has only one shop and two cafés, is very quiet. My grandfather, who was a fisherman there for forty years, taught me to sail in the bay. There is a little beach where children look for crabs, and a cliff path that takes you to an old lighthouse.\n\nThe people who live there are friendly, and the café whose owner makes the best scones in England is always full. It's a place where I can forget about my phone and simply relax.",
      },
    ],
  }),
  P.quiz("u09-quiz", [
    qe("whose", "Which word shows possession in a relative clause?", "Яке слово виражає належність у відносному реченні?", ["who", "which", "whose", "whom"], "c"),
    qe("that-nondef", "Which sentence is NOT correct?", "Яке речення НЕправильне?", ["The car that I bought is red.", "My car, which is red, is new.", "My car, that is red, is new.", "The car I bought is red."], "c"),
    qe("omit", "In which sentence can you leave out the relative pronoun?", "У якому реченні можна пропустити відносний займенник?", ["The man who called was angry.", "The book that I read was long.", "My sister, who lives in Kyiv, is here.", "The dog which bit me was big."], "b"),
    qe("where", "Which is correct?", "Що правильно?", ["The town where I live in is small.", "The town where I live is small.", "The town which I live is small.", "The town where I live it is small."], "b"),
    qe("commas", "What do commas around a relative clause show?", "Що показують коми навколо відносного речення?", ["The information is essential", "The information is extra", "The pronoun can be left out", "The clause is a question"], "b"),
  ]),
]);
