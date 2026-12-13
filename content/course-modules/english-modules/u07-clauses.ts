import { planned, qe } from "./shared";

const P = planned("clauses");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const clausesModule = P.module([
  P.lecture("time-clauses"),
  P.practice("time-clauses-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct tense. Remember: no will after time words.",
        layout: "lines",
        text: [
          "I'll wait here until you [[come back|get back::come back]].",
          "As soon as she [[arrives::arrive]], we'll start the meeting.",
          "Don't forget to lock the door before you [[leave|go out::leave]].",
          "We'll go for a walk after we [[have had|'ve had|have::have]] lunch.",
          "By the time you [[get::get]] there, the shop will have closed.",
          "I'll let you know the moment I [[hear::hear]] any news.",
          "While you [[are cooking|'re cooking::cook]], I'll set the table.",
        ].join("\n"),
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I'll call you when I will get home.", answers: ["I'll call you when I get home.", "I will call you when I get home."] },
          { sentence: "We won't start until everyone will arrive.", answers: ["We won't start until everyone arrives.", "We won't start until everyone has arrived."] },
          { sentence: "Once you have finished, you can go home." },
          { sentence: "She'll be happy when she'll see the results.", answers: ["She'll be happy when she sees the results.", "She will be happy when she sees the results."] },
          { sentence: "Before you will sign it, read the contract carefully.", answers: ["Before you sign it, read the contract carefully."] },
        ],
      },
    ],
  }),
  P.lecture("result-reason-purpose"),
  P.practice("result-reason-purpose-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "It was [[so/*such]] a hot day that we stayed indoors.",
          "The film was [[*so/such]] boring that I left early.",
          "There were [[*so/such]] many people that we couldn't get in.",
          "I'm saving money [[*so that/because]] I can buy a car.",
          "She took a taxi [[*so as not to/not to]] be late.",
          "[[*As/So]] it was raining, we took umbrellas.",
          "We left early [[*in case/so]] there was traffic.",
          "He works hard [[*in order to/so that to]] pass his exams.",
        ].join("\n"),
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "The soup was so salty that I couldn't eat it.", keyword: "such", before: "It was", after: "that I couldn't eat it.", answers: ["such salty soup"] },
          { source: "I went to the shop to buy some milk.", keyword: "order", before: "I went to the shop", after: "some milk.", answers: ["in order to buy"] },
          { source: "We didn't go out because of the rain.", keyword: "raining", before: "We didn't go out because", after: ".", answers: ["it was raining"] },
          { source: "Take a map because you might get lost.", keyword: "case", before: "Take a map", after: "lost.", answers: ["in case you get"] },
          { source: "She whispered because she didn't want to wake the baby.", keyword: "so", before: "She whispered", after: "wake the baby.", answers: ["so as not to", "so that she wouldn't", "so she wouldn't"] },
        ],
      },
    ],
  }),
  P.lecture("contrast-manner"),
  P.practice("contrast-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences with the words given.",
        items: [
          { source: "It was raining, but we went for a walk. (although)", lead: "Although ___, we went for a walk.", answers: ["it was raining"] },
          { source: "It was raining, but we went for a walk. (despite)", lead: "Despite ___, we went for a walk.", answers: ["the rain", "the fact that it was raining"] },
          { source: "He's very rich, but he isn't happy. (even though)", lead: "Even though ___, he isn't happy.", answers: ["he's very rich", "he is very rich"] },
          { source: "She was tired, but she kept working. (in spite of)", lead: "In spite of ___, she kept working.", answers: ["being tired", "her tiredness", "the fact that she was tired"] },
          { source: "The hotel was cheap. However, it was very clean. (although)", lead: "Although ___, it was very clean.", answers: ["the hotel was cheap", "it was cheap"] },
        ],
      },
      {
        kind: "match",
        instructions: "Match the beginnings and endings.",
        pairs: [
          { left: "He talks as if", right: "he knew everything." },
          { left: "What a", right: "beautiful view!" },
          { left: "How", right: "kind of you!" },
          { left: "Despite", right: "feeling ill, she went to work." },
          { left: "Although she felt ill,", right: "she went to work." },
          { left: "It looks as though", right: "it's going to snow." },
        ],
      },
    ],
  }),
  P.lecture("u07-words"),
  P.practice("u07-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "The flight was cancelled [[because of|due to]] the fog.",
          "We stayed at home [[because of|due to]] the strike.",
          "I bought this [[for]] my sister.",
          "[[Despite]] the noise, the baby slept well.",
          "She went to Paris [[for]] a holiday.",
          "[[Thanks to]] your help, we finished on time.",
        ].join("\n"),
        extra: ["although"],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "[[*In spite of/Although]] the cold, they swam in the sea.",
          "[[In spite of/*Although]] it was cold, they swam in the sea.",
          "The game was postponed [[*owing to/because]] bad weather.",
          "He came back [[*for/to]] his umbrella.",
          "I went to the bank [[for/*to]] get some cash.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u07-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "do up", right: "fasten; decorate or repair" },
          { left: "do without", right: "manage without something" },
          { left: "do away with", right: "get rid of; abolish" },
          { left: "be/have to do with", right: "be connected with" },
          { left: "do over", right: "do again" },
        ],
        extra: ["wash the dishes quickly"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "Do [[up]] your coat. It's freezing outside.",
          "They're doing [[up]] an old farmhouse.",
          "There's no sugar, so we'll have to do [[without]].",
          "The government wants to do [[away with]] the old tax.",
          "What does your job have to do [[with]] music?",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u07-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Although he was ill, he played the match.", keyword: "despite", before: "He played the match", after: "ill.", answers: ["despite being"] },
          { source: "It was such a good book that I read it twice.", keyword: "so", before: "The book", after: "that I read it twice.", answers: ["was so good"] },
          { source: "I'll stay at home until the plumber comes.", keyword: "before", before: "I won't go out", after: "comes.", answers: ["before the plumber"] },
          { source: "She left early because she wanted to catch the train.", keyword: "to", before: "She left early", after: "the train.", answers: ["in order to catch", "so as to catch", "to catch"] },
          { source: "He behaves like the owner, but he isn't.", keyword: "as", before: "He behaves", after: "the owner.", answers: ["as if he were", "as if he was", "as though he were", "as though he was"] },
        ],
      },
    ],
  }),
  P.practice("u07-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You and a friend discuss whether to move to a big city. Give your opinion as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "I'm thinking of moving to the city. What do you think?" },
          { role: 1, cue: "(although / expensive / lots of jobs)", answers: ["Although it's expensive, there are lots of jobs", "Although it is expensive, there are lots of jobs"] },
          { role: 0, text: "True. But isn't it dangerous?" },
          { role: 1, cue: "(despite / some crime / most areas are safe)", answers: ["Despite some crime, most areas are safe", "Despite the crime, most areas are safe"] },
          { role: 0, text: "And why would I go there?" },
          { role: 1, cue: "(so that / you can find a better job)", answers: ["So that you can find a better job", "You could go so that you can find a better job"] },
          { role: 0, text: "Hmm. The traffic is terrible, though." },
          { role: 1, cue: "(so bad / that / people cycle)", answers: ["It's so bad that people cycle", "The traffic is so bad that people cycle", "It is so bad that people cycle"] },
        ],
      },
    ],
  }),
  P.practice("u07-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a for-and-against essay: 'Should everyone learn to drive?'",
        brief: "Give the arguments for, then the arguments against, and finish with your opinion. Link your ideas with clauses of reason, result, purpose and contrast.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "contrast", label: "contrast: although, even though, despite, in spite of, however", pattern: "\\b(although|even though|despite|in spite of|however|whereas|while)\\b", min: 2 },
          { id: "reason", label: "reason: because, as, since, due to", pattern: "\\b(because|as|since|due to|owing to)\\b" },
          { id: "purpose", label: "purpose: to, in order to, so that", pattern: "\\b(in order to|so as to|so that)\\b" },
          { id: "result", label: "result: so, so…that, such…that, therefore", pattern: "\\b(so|therefore|as a result|such)\\b" },
        ],
        model: "Should everyone learn to drive?\n\nThere are good reasons for learning to drive. Firstly, a car gives you freedom, since you can travel whenever you want. Secondly, in the countryside buses are so rare that a car is often the only way to get to work. Many people also learn in order to help elderly relatives.\n\nHowever, there are arguments against it. Driving lessons are expensive, and cars cost a lot to run. Moreover, cities are so crowded that public transport is often faster. Although cars are becoming cleaner, they still cause pollution, so fewer cars would be better for the planet.\n\nIn my opinion, people who live in the country should learn to drive so that they can be independent. Despite this, I don't think it is necessary for everyone, especially in big cities.",
      },
    ],
  }),
  P.quiz("u07-quiz", [
    qe("time-clause", "Which is correct?", "Що правильно?", ["I'll phone you after I'll arrive.", "I'll phone you after I arrive.", "I phone you after I'll arrive.", "I'll phone you after I arrived."], "b"),
    qe("so-such", "Which is correct?", "Що правильно?", ["It was so a good film.", "It was such good film.", "It was such a good film.", "It was a so good film."], "c"),
    qe("despite", "Which is correct?", "Що правильно?", ["Despite it rained, we went out.", "Despite the rain, we went out.", "Despite of the rain, we went out.", "Although the rain, we went out."], "b"),
    qe("in-case", "'Take a coat in case it rains.' This means…", "'Take a coat in case it rains.' Це означає…", ["Take it only when it starts raining", "Take it because it might rain", "Don't take it if it rains", "It is raining now"], "b"),
    qe("as-if", "Which sentence describes manner?", "Яке речення описує спосіб дії?", ["He left as it was late.", "She sings as if she were a star.", "As soon as I arrived, I called.", "As I was walking, I saw him."], "b"),
  ]),
]);
