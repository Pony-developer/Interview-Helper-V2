import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("adjectives-adverbs", englishUpperPlan);
const R = planned("revision-1", englishUpperPlan);

export const adjectivesUpperModule = P.module([
  P.lecture("adjectives-adverbs-upper"),
  P.practice("adjectives-adverbs-practice", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the words in the correct order.",
        items: [
          { words: ["a", "charming", "little", "old", "stone", "cottage"] },
          { words: ["an", "elegant", "long", "black", "silk", "evening", "dress"] },
          { words: ["She", "speaks", "Spanish", "remarkably", "well."] },
          { words: ["The", "rich", "don't", "always", "pay", "enough", "tax."] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "The view from the top was [[very/*absolutely]] magnificent.",
          "I'm [[*very/absolutely]] tired after the trip.",
          "The film was [[*absolutely/very]] terrifying.",
          "He's [[*highly/high]] respected by his colleagues.",
          "She arrived [[*late/lately]] for the meeting.",
          "I haven't seen her much [[*lately/late]].",
          "The bird flew [[*high/highly]] above the trees.",
          "We've [[*nearly/near]] finished.",
          "The doors opened [[*wide/widely]] and the crowd rushed in.",
          "It's [[*widely/wide]] believed that the castle is haunted.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("comparisons-upper"),
  P.practice("comparisons-upper-practice", {
    sections: [
      {
        kind: "table",
        instructions: "Complete the table.",
        columns: ["Word", "Comparative", "Superlative"],
        rows: [
          ["clever", "[[cleverer|more clever]]", "[[the cleverest|the most clever]]"],
          ["narrow", "[[narrower]]", "[[the narrowest]]"],
          ["well", "[[better]]", "[[the best]]"],
          ["far", "[[further|farther]]", "[[the furthest|the farthest]]"],
          ["badly", "[[worse]]", "[[the worst]]"],
          ["little (amount)", "[[less]]", "[[the least]]"],
          ["thoroughly", "[[more thoroughly]]", "[[the most thoroughly]]"],
          ["old (family)", "[[elder|older]]", "[[the eldest|the oldest]]"],
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "This flat is half the size of our old one.", keyword: "twice", before: "Our old flat was", after: "this one.", answers: ["twice as big as", "twice the size of", "twice as large as"] },
          { source: "I've never met anyone as stubborn as Paul.", keyword: "most", before: "Paul is", after: "I've ever met.", answers: ["the most stubborn person", "the most stubborn man"] },
          { source: "As it gets darker, it gets colder.", keyword: "the", before: "The darker it gets,", after: "gets.", answers: ["the colder it"] },
          { source: "Tom isn't nearly as patient as his sister.", keyword: "far", before: "Tom's sister is", after: "he is.", answers: ["far more patient than"] },
          { source: "Prices keep rising faster and faster.", keyword: "more", before: "Prices are rising", after: "quickly.", answers: ["more and more"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete with like or as.",
        layout: "lines",
        text: [
          "She works [[as]] a nurse at the city hospital.",
          "He swims [[like]] a fish.",
          "Do [[as]] I say, not as I do!",
          "It looks [[like]] rain.",
          "[[As]] your friend, I have to tell you the truth.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("u03-words"),
  P.practice("u03-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "She's very good [[at]] languages.",
          "I'm fed up [[with]] this weather.",
          "He's very proud [[of]] his garden.",
          "Are you aware [[of]] the risks?",
          "This town is famous [[for]] its cheese.",
          "She's very keen [[on]] tennis.",
          "I'm not responsible [[for]] his behaviour.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "Your phone is similar [[*to/with]] mine.",
          "He was disappointed [[*with/at]] the results.",
          "She's capable [[*of/for]] much better work.",
          "I'm terrible [[*at/in]] remembering names.",
          "He's addicted [[*to/on]] his phone.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u03-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "look on", right: "watch without taking part" },
          { left: "look out", right: "be careful" },
          { left: "look over", right: "examine quickly" },
          { left: "look through", right: "read quickly; ignore somebody you know" },
          { left: "look up", right: "improve; search for (information)" },
          { left: "look in on", right: "visit briefly" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "A crowd looked [[on]] as the firefighters rescued the cat.",
          "Look [[out]]! There's a car coming!",
          "Could you look [[over]] my essay before I hand it in?",
          "She looked [[through]] me as if I didn't exist.",
          "Things are looking [[up]] – I've finally found a job.",
          "I'll look [[in on]] Grandma on my way home.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u03-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "text",
        text: "The new museum is [[impressive::IMPRESS]] both inside and out. The building is [[surprisingly::SURPRISE]] modern, and its glass walls make it look [[light::LIGHT]] and [[spacious::SPACE]]. The guides are [[knowledgeable::KNOWLEDGE]] and very [[helpful::HELP]], and the café is [[reasonably::REASON]] priced. My only criticism is the [[length::LONG]] of the queues at weekends.",
      },
    ],
  }),
  P.practice("u03-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "She is more taller than her brother.", answers: ["She is taller than her brother.", "She's taller than her brother."] },
          { sentence: "The film was very fantastic.", answers: ["The film was absolutely fantastic.", "The film was really fantastic.", "The film was fantastic."] },
          { sentence: "He drives very careful.", answers: ["He drives very carefully."] },
          { sentence: "This is the most interesting book I've ever read." },
          { sentence: "She looks like a doctor in that hospital.", answers: ["She works as a doctor in that hospital."] },
          { sentence: "It's getting more and more cold.", answers: ["It's getting colder and colder.", "It is getting colder and colder."] },
          { sentence: "I feel badly about what happened.", answers: ["I feel bad about what happened."] },
        ],
      },
    ],
  }),
  P.practice("u03-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Nobody in the team runs as fast as Mia.", keyword: "fastest", before: "Mia", after: "in the team.", answers: ["runs the fastest", "is the fastest runner", "is the fastest"] },
          { source: "Her second novel was less successful than her first.", keyword: "as", before: "Her second novel wasn't", after: "her first.", answers: ["as successful as"] },
          { source: "He's a very fluent speaker of Japanese.", keyword: "fluently", before: "He", after: ".", answers: ["speaks Japanese very fluently"] },
          { source: "I've never stayed in such a comfortable hotel.", keyword: "most", before: "It's the", after: "I've ever stayed in.", answers: ["most comfortable hotel"] },
          { source: "This exam was easier than I expected.", keyword: "difficult", before: "This exam wasn't", after: "I expected.", answers: ["as difficult as"] },
        ],
      },
    ],
  }),
  P.practice("u03-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You and a friend are choosing a holiday. Compare the options as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "So, the mountains or the seaside?" },
          { role: 1, cue: "(mountains / far / quiet / seaside)", answers: ["The mountains are far quieter than the seaside", "The mountains are much quieter than the seaside"] },
          { role: 0, text: "True, but the seaside is warmer." },
          { role: 1, cue: "(yes, but / not nearly / as / relaxing)", answers: ["Yes, but it isn't nearly as relaxing", "Yes, but it's not nearly as relaxing", "Yes, but it is not nearly as relaxing"] },
          { role: 0, text: "And the cost?" },
          { role: 1, cue: "(the cabin / cheapest / option we've found)", answers: ["The cabin is the cheapest option we've found", "The cabin is the cheapest option we have found"] },
          { role: 0, text: "OK, the mountains it is!" },
          { role: 1, cue: "(the sooner / book / the better)", answers: ["The sooner we book, the better", "The sooner we book it, the better"] },
        ],
      },
    ],
  }),
  P.practice("u03-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Describe a place that means a lot to you.",
        brief: "Describe what it looks like, how it makes you feel and how it has changed. Use adjectives in the right order, adverbs, and comparisons.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "comparative", label: "a comparative structure (-er than, more … than, not as … as)", pattern: "\\b(\\w+er|more\\s+\\w+|less\\s+\\w+)\\s+than\\b|\\bas\\s+\\w+\\s+as\\b" },
          { id: "superlative", label: "a superlative (the -est, the most …)", pattern: "\\bthe\\s+(\\w+est|most\\s+\\w+|least\\s+\\w+|best|worst)\\b" },
          { id: "adverbs", label: "adverbs (-ly)", pattern: "\\b\\w{3,}ly\\b", min: 3 },
          { id: "linking", label: "a linking verb + adjective (looks, feels, seems, sounds…)", pattern: "\\b(look|looks|looked|feel|feels|felt|seem|seems|seemed|sound|sounds|smell|smells)\\s+(\\w+ly\\s+)?\\w+" },
        ],
        model: "The place I love most is my grandparents' small white farmhouse in the hills. It stands at the end of a long narrow lane, surrounded by ancient olive trees.\n\nInside, it feels surprisingly cool even in August. The kitchen, with its huge old wooden table, is the warmest and friendliest room I know. My grandmother still cooks there every day, moving slowly but confidently between the stove and the table.\n\nThe village has changed a lot. The roads are wider and busier than they used to be, and the shops are more modern. But the farmhouse is just as peaceful as it was when I was a child. The longer I stay there, the calmer I feel. Whenever life gets difficult, I close my eyes and imagine that quiet kitchen.",
      },
    ],
  }),
  P.quiz("u03-quiz", [
    qe("gradable", "Which is correct?", "Що правильно?", ["very exhausted", "absolutely exhausted", "a bit exhausted very", "absolutely tired"], "b"),
    qe("hardly", "'I can hardly see.' means…", "'I can hardly see.' означає…", ["I see well.", "I can almost not see.", "I see with effort but clearly.", "I can see hard objects."], "b"),
    qe("like-as", "Which is correct?", "Що правильно?", ["She works like a teacher.", "She works as a teacher.", "She works as if teacher.", "She works like teacher."], "b"),
    qe("twice", "Which is correct?", "Що правильно?", ["twice as expensive as", "twice more expensive as", "two times as expensive than", "twice expensive than"], "a"),
    qe("elder", "Where can 'elder' be used?", "Де можна вжити 'elder'?", ["My elder sister", "This house is elder than mine", "She is elder than me", "The eldest house"], "a"),
  ]),
]);

export const upperRevision1Module = R.module([
  R.practice("revision-1-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the words in brackets into the correct form.",
        layout: "text",
        text: "I [[have been learning|'ve been learning::learn]] to play the cello for three years now. When I [[started::start]], I couldn't even hold the bow [[properly::proper]]. My teacher, who [[has taught|'s taught|has been teaching::teach]] for decades, made me [[practise|practice::practise]] scales for hours. It was the [[most boring::boring]] part of my week, but it worked. Next month I [[am playing|'m playing|will be playing|'ll be playing::play]] in my first concert, and by the end of the year I hope [[to have learned|to have learnt::learn]] a whole sonata.",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "He's used to ___ long hours.", options: ["work", "working", "worked"], answer: 1 },
          { prompt: "This is ___ meal I've ever eaten.", options: ["the most delicious", "the more delicious", "most delicious"], answer: 0 },
          { prompt: "I stopped ___ a coffee on the way to work.", options: ["having", "to have", "have"], answer: 1 },
          { prompt: "When I arrived, they ___ for an hour.", options: ["had waited", "had been waiting", "were waiting"], answer: 1 },
          { prompt: "The exam was ___ difficult that nobody passed.", options: ["such", "so", "too"], answer: 1 },
          { prompt: "Not ___ the way, we asked a passer-by.", options: ["knowing", "known", "to know"], answer: 0 },
        ],
      },
    ],
  }),
  R.practice("revision-1-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "The police are [[after]] a man in a red coat.",
          "Sorry I'm late – I was held [[up]] at work.",
          "Could you look [[over]] this contract for me?",
          "She insisted [[on]] paying for everyone.",
          "He's very proud [[of]] his children.",
          "The match is [[off]] because of the snow.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "be up to", right: "be doing something secret" },
          { left: "hold out", right: "last; resist" },
          { left: "look up to", right: "admire" },
          { left: "hold back", right: "control your feelings" },
          { left: "look on", right: "watch without taking part" },
          { left: "be over", right: "be finished" },
        ],
      },
    ],
  }),
  R.practice("revision-1-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "She hasn't driven a car for years.", keyword: "last", before: "It's years since she", after: "a car.", answers: ["last drove"] },
          { source: "'I'll pay you back tomorrow,' he said to me.", keyword: "promised", before: "He", after: "back the next day.", answers: ["promised to pay me"] },
          { source: "The suitcase was too heavy for me to lift.", keyword: "enough", before: "The suitcase wasn't", after: "to lift.", answers: ["light enough for me"] },
          { source: "Jo's flat is much smaller than mine.", keyword: "nearly", before: "Jo's flat isn't", after: "mine.", answers: ["nearly as big as", "nearly as large as"] },
        ],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "I've been knowing her for years.", answers: ["I've known her for years.", "I have known her for years."] },
          { sentence: "He suggested to meet at six.", answers: ["He suggested meeting at six.", "He suggested that we meet at six."] },
          { sentence: "She is the most cleverest student in the class.", answers: ["She is the cleverest student in the class.", "She is the most clever student in the class."] },
          { sentence: "We were made to wait for two hours." },
          { sentence: "When I was young I would have a dog.", answers: ["When I was young I had a dog.", "When I was young I used to have a dog."] },
        ],
      },
    ],
  }),
  R.quiz("revision-1-quiz", [
    qe("r1", "Which is correct?", "Що правильно?", ["I'm thinking you're right.", "I think you're right.", "I've been thinking you're right since.", "I'm think you're right."], "b"),
    qe("r2", "'By next June I ___ here for ten years.'", "'By next June I ___ here for ten years.'", ["will work", "will have been working", "am working", "work"], "b"),
    qe("r3", "Which means 'I intend to'?", "Що означає 'я маю намір'?", ["I mean doing it.", "I mean to do it.", "I mean do it.", "I'm meaning do it."], "b"),
    qe("r4", "Which is correct?", "Що правильно?", ["It's absolutely cold.", "It's absolutely freezing.", "It's very freezing.", "It's absolutely chilly."], "b"),
  ]),
]);
