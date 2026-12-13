import { planned, qe } from "./shared";

const R = planned("revision-4");
const V = planned("reference");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const revision4Module = R.module([
  R.practice("revision-4-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Complete the text with one word or the correct form of the verb in brackets.",
        layout: "text",
        text: "Dear Mr Green,\n\nI [[am writing|'m writing::write]] to complain [[about]] the hotel where I stayed last week. When I arrived, I was told that my room [[had not been cleaned|hadn't been cleaned::not/clean]]. I asked the receptionist [[when|if|whether]] it would be ready, but she said she [[didn't|did not]] know. The room was [[so]] noisy that I [[couldn't|could not|wasn't able to::can/not]] sleep. If I [[had known|'d known::know]] this, I would [[have]] booked another hotel. I expect [[to receive::receive]] a full refund.\n\nYours sincerely,\nAnn Lee",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "By the time we arrived, the concert ___.", options: ["finished", "had finished", "has finished"], answer: 1 },
          { prompt: "You ___ wear a tie. It's not a formal dinner.", options: ["mustn't", "needn't", "can't"], answer: 1 },
          { prompt: "The man ___ car was stolen called the police.", options: ["who", "whose", "which"], answer: 1 },
          { prompt: "I'd rather you ___ here.", options: ["don't smoke", "didn't smoke", "not smoke"], answer: 1 },
          { prompt: "This is ___ restaurant in town.", options: ["the better", "the best", "best"], answer: 1 },
          { prompt: "Could you tell me where ___?", options: ["is the museum", "the museum is", "does the museum"], answer: 1 },
          { prompt: "He's used to ___ in the dark.", options: ["drive", "driving", "drove"], answer: 1 },
          { prompt: "I'll call you as soon as I ___.", options: ["arrive", "will arrive", "arrived"], answer: 0 },
        ],
      },
    ],
  }),
  R.practice("revision-4-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "Can you look [[after]] my plants while I'm away?",
          "I can't put up [[with]] this noise.",
          "She takes [[after]] her father.",
          "The meeting was put [[off]] until Friday.",
          "Your bag is similar [[to]] mine.",
          "I'll finish it [[by]] Monday.",
          "We made [[for]] the exit.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "look into", right: "investigate" },
          { left: "make up", right: "invent a story" },
          { left: "put out", right: "stop a fire" },
          { left: "take up", right: "start a hobby" },
          { left: "look up to", right: "admire" },
          { left: "make out", right: "manage to see or hear" },
        ],
      },
    ],
  }),
  R.practice("revision-4-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "My sister is a better swimmer than me.", keyword: "well", before: "I can't swim", after: "my sister.", answers: ["as well as"] },
          { source: "'Where did you buy it?' she asked me.", keyword: "where", before: "She asked me", after: "it.", answers: ["where I had bought"] },
          { source: "They are building a new school in our town.", keyword: "being", before: "A new school", after: "in our town.", answers: ["is being built"] },
          { source: "I regret not studying harder.", keyword: "wish", before: "I", after: "harder.", answers: ["wish I had studied", "wish I'd studied"] },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences as instructed.",
        items: [
          { source: "Somebody has stolen my bag. (passive)", lead: "My bag ___.", answers: ["has been stolen"] },
          { source: "I didn't take a map, so I got lost. (third conditional)", lead: "If I had taken a map, ___.", answers: ["I wouldn't have got lost", "I would not have got lost", "I wouldn't have gotten lost"] },
          { source: "A hairdresser cuts my hair. (have something done)", lead: "I ___.", answers: ["have my hair cut"] },
          { source: "Is this seat free? (indirect question)", lead: "Do you know ___?", answers: ["if this seat is free", "whether this seat is free"] },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I have seen him yesterday.", answers: ["I saw him yesterday."] },
          { sentence: "She suggested to go home.", answers: ["She suggested going home."] },
          { sentence: "He gave me a good advice.", answers: ["He gave me some good advice.", "He gave me good advice.", "He gave me a good piece of advice."] },
          { sentence: "Neither of them likes spicy food." },
          { sentence: "The film was so boring film that I left.", answers: ["The film was so boring that I left.", "It was such a boring film that I left."] },
        ],
      },
    ],
  }),
  R.practice("final-test", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "Look! The children ___ in the snow.", options: ["play", "are playing", "have played"], answer: 1 },
          { prompt: "I ___ my keys. I can't find them anywhere.", options: ["lost", "have lost", "had lost"], answer: 1 },
          { prompt: "We used to ___ by the sea.", options: ["live", "living", "lived"], answer: 0 },
          { prompt: "This time next year I ___ at university.", options: ["will study", "will be studying", "study"], answer: 1 },
          { prompt: "He's too tired ___.", options: ["to drive", "driving", "for driving"], answer: 0 },
          { prompt: "You ___ have seen him. He's in Japan.", options: ["mustn't", "can't", "needn't"], answer: 1 },
          { prompt: "The museum ___ every year by millions of people.", options: ["visits", "is visited", "has visited"], answer: 1 },
          { prompt: "___ the rain, the match went ahead.", options: ["Although", "Despite", "However"], answer: 1 },
          { prompt: "If I ___ rich, I'd buy an island.", options: ["am", "were", "would be"], answer: 1 },
          { prompt: "That's the town ___ I was born.", options: ["which", "where", "whose"], answer: 1 },
          { prompt: "She told me ___ worry.", options: ["not", "don't", "not to"], answer: 2 },
          { prompt: "We're having our car ___.", options: ["service", "serviced", "servicing"], answer: 1 },
          { prompt: "I need ___ information.", options: ["an", "some", "many"], answer: 1 },
          { prompt: "He works ___ than his brother.", options: ["harder", "more hard", "hardlier"], answer: 0 },
          { prompt: "There's ___ time left. Hurry up!", options: ["few", "little", "a few"], answer: 1 },
          { prompt: "You're French, ___?", options: ["are you", "aren't you", "don't you"], answer: 1 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "She [[has been working|'s been working::work]] here since 2015.",
          "When I got home, everyone [[had gone::go]] to bed.",
          "I'm looking forward to [[seeing::see]] you.",
          "If it [[rains::rain]] tomorrow, we'll stay in.",
          "The letter [[was sent::send]] last Monday.",
          "I wish I [[could::can]] speak Chinese.",
        ].join("\n"),
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I haven't been to the cinema for months.", keyword: "time", before: "The last", after: "to the cinema was months ago.", answers: ["time I went"] },
          { source: "'I'll help you,' he said to me.", keyword: "offered", before: "He", after: "me.", answers: ["offered to help"] },
          { source: "It's possible that she missed the train.", keyword: "might", before: "She", after: "the train.", answers: ["might have missed"] },
          { source: "Paul is the tallest boy in the class.", keyword: "as", before: "No other boy in the class is", after: "Paul.", answers: ["as tall as"] },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I am agree with you.", answers: ["I agree with you."] },
          { sentence: "Where you live?", answers: ["Where do you live?"] },
          { sentence: "She can to play the piano.", answers: ["She can play the piano."] },
          { sentence: "I've been waiting for an hour." },
          { sentence: "The news are good.", answers: ["The news is good."] },
        ],
      },
    ],
  }),
  R.quiz("revision-4-quiz", [
    qe("q1", "Which sentence is correct?", "Яке речення правильне?", ["I'm living here since 2019.", "I've lived here since 2019.", "I live here since 2019.", "I lived here since 2019."], "b"),
    qe("q2", "'I'll tell her when she ___.'", "'I'll tell her when she ___.'", ["will come", "comes", "came", "would come"], "b"),
    qe("q3", "Which is correct?", "Що правильно?", ["The book which I'm reading it is good.", "The book I'm reading is good.", "The book what I'm reading is good.", "The book whose I'm reading is good."], "b"),
    qe("q4", "'Can you swim?' he asked. → He asked me ___.", "'Can you swim?' he asked. → He asked me ___.", ["can I swim", "if I could swim", "could I swim", "that I could swim"], "b"),
    qe("q5", "Which is correct?", "Що правильно?", ["She is the most clever girl.", "She is the cleverest girl.", "She is the more clever girl.", "She is cleverest girl."], "b"),
  ]),
]);

/** One row per verb: the infinitive is given, the two other forms are to write. */
const row = (inf: string, past: string, participle: string) => [inf, `[[${past}]]`, `[[${participle}]]`];
const COLUMNS = ["Infinitive", "Past simple", "Past participle"];

export const referenceModule = V.module([
  V.lecture("irregular-verbs-list"),
  V.practice("irregular-verbs-a-f", {
    sections: [
      {
        kind: "table",
        instructions: "Write the past simple and the past participle.",
        columns: COLUMNS,
        rows: [
          row("be", "was|were", "been"),
          row("become", "became", "become"),
          row("bite", "bit", "bitten"),
          row("blow", "blew", "blown"),
          row("break", "broke", "broken"),
          row("bring", "brought", "brought"),
          row("build", "built", "built"),
          row("choose", "chose", "chosen"),
          row("cost", "cost", "cost"),
          row("dig", "dug", "dug"),
          row("draw", "drew", "drawn"),
          row("dream", "dreamt|dreamed", "dreamt|dreamed"),
          row("drink", "drank", "drunk"),
          row("eat", "ate", "eaten"),
          row("feed", "fed", "fed"),
          row("fight", "fought", "fought"),
          row("find", "found", "found"),
          row("fly", "flew", "flown"),
        ],
      },
      {
        kind: "dictation",
        instructions: "Listen and write the sentences.",
        items: [
          { text: "The dog bit the postman and ran away." },
          { text: "Have you ever flown in a helicopter?" },
          { text: "They built their house by the lake." },
        ],
      },
    ],
  }),
  V.practice("irregular-verbs-f-r", {
    sections: [
      {
        kind: "table",
        instructions: "Write the past simple and the past participle.",
        columns: COLUMNS,
        rows: [
          row("forbid", "forbade", "forbidden"),
          row("forgive", "forgave", "forgiven"),
          row("freeze", "froze", "frozen"),
          row("get", "got", "got|gotten"),
          row("grow", "grew", "grown"),
          row("hang", "hung", "hung"),
          row("hide", "hid", "hidden"),
          row("hold", "held", "held"),
          row("hurt", "hurt", "hurt"),
          row("know", "knew", "known"),
          row("lay", "laid", "laid"),
          row("lead", "led", "led"),
          row("lend", "lent", "lent"),
          row("lie (= lie down)", "lay", "lain"),
          row("lose", "lost", "lost"),
          row("mean", "meant", "meant"),
          row("ride", "rode", "ridden"),
          row("rise", "rose", "risen"),
        ],
      },
      {
        kind: "dictation",
        instructions: "Listen and write the sentences.",
        items: [
          { text: "The lake froze during the night." },
          { text: "She hid the letter under her pillow." },
          { text: "Prices have risen sharply this year." },
        ],
      },
    ],
  }),
  V.practice("irregular-verbs-r-w", {
    sections: [
      {
        kind: "table",
        instructions: "Write the past simple and the past participle.",
        columns: COLUMNS,
        rows: [
          row("seek", "sought", "sought"),
          row("shake", "shook", "shaken"),
          row("shine", "shone", "shone"),
          row("shoot", "shot", "shot"),
          row("shrink", "shrank", "shrunk"),
          row("sink", "sank", "sunk"),
          row("spend", "spent", "spent"),
          row("spread", "spread", "spread"),
          row("stick", "stuck", "stuck"),
          row("sting", "stung", "stung"),
          row("swear", "swore", "sworn"),
          row("swim", "swam", "swum"),
          row("tear", "tore", "torn"),
          row("throw", "threw", "thrown"),
          row("wake", "woke", "woken"),
          row("wear", "wore", "worn"),
          row("win", "won", "won"),
          row("write", "wrote", "written"),
        ],
      },
      {
        kind: "dictation",
        instructions: "Listen and write the sentences.",
        items: [
          { text: "My favourite jumper shrank in the wash." },
          { text: "He has never worn a suit in his life." },
          { text: "The ship sank in a terrible storm." },
        ],
      },
    ],
  }),
]);
