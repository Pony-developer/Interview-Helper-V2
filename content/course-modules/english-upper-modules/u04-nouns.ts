import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("nouns-articles", englishUpperPlan);

export const nounsUpperModule = P.module([
  P.lecture("nouns-upper"),
  P.practice("nouns-upper-practice", {
    sections: [
      {
        kind: "sort",
        instructions: "Which verb form does each noun take?",
        groups: [
          { id: "sing", label: "Singular verb (is / has)" },
          { id: "plur", label: "Plural verb (are / have)" },
        ],
        items: [
          { text: "the news", group: "sing" },
          { text: "the police", group: "plur" },
          { text: "economics", group: "sing" },
          { text: "trousers", group: "plur" },
          { text: "the accommodation", group: "sing" },
          { text: "cattle", group: "plur" },
          { text: "ten kilometres (as a distance)", group: "sing" },
          { text: "the elderly", group: "plur" },
          { text: "everyone", group: "sing" },
          { text: "the stairs", group: "plur" },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct option.",
        layout: "lines",
        text: [
          "Could you give me [[an/*some]] advice?",
          "I've got [[*a/–]] terrible headache.",
          "We need to buy some new [[furnitures/*furniture]].",
          "There's [[*a hair/hair]] in my soup!",
          "She has beautiful long [[hairs/*hair]].",
          "I'd like [[*two coffees/two coffee]], please.",
          "We stayed at [[*my aunt's/the aunt of me]] house.",
          "The [[*end of the film/film's end]] was disappointing.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("articles-upper"),
  P.practice("articles-upper-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Fill in a, an or the. Write 0 if no article is needed.",
        layout: "text",
        text: "Last year I spent [[a]] month travelling around [[0|no article]] Scotland. I started in [[0|no article]] Edinburgh, which has [[an]] amazing castle on [[a|the]] hill. Then I took [[the]] train to [[the]] Highlands and climbed [[0|no article]] Ben Nevis, [[the]] highest mountain in [[the]] UK. I'd never been so tired in my life! On [[the]] way back I visited [[0|no article]] Loch Ness, but [[the]] monster didn't appear.",
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "The life is too short to worry.", answers: ["Life is too short to worry."] },
          { sentence: "She plays piano beautifully.", answers: ["She plays the piano beautifully."] },
          { sentence: "My brother is engineer.", answers: ["My brother is an engineer."] },
          { sentence: "We went to the bed very late.", answers: ["We went to bed very late."] },
          { sentence: "The Amazon flows into the Atlantic." },
          { sentence: "He was sent to the prison for five years.", answers: ["He was sent to prison for five years."] },
          { sentence: "I'm studying the history at university.", answers: ["I'm studying history at university.", "I am studying history at university."] },
        ],
      },
    ],
  }),
  P.lecture("word-formation-guide"),
  P.practice("word-formation-guide-practice", {
    sections: [
      {
        kind: "table",
        instructions: "Complete the word families.",
        columns: ["Verb", "Noun", "Adjective"],
        rows: [
          ["[[=decide]]", "[[=decision]]", "[[=decisive]]"],
          ["create", "[[creation|creativity]]", "[[creative]]"],
          ["[[succeed]]", "success", "[[successful]]"],
          ["attract", "[[attraction]]", "[[attractive]]"],
          ["[[please]]", "pleasure", "[[pleasant|pleased|pleasing]]"],
          ["[[strengthen]]", "strength", "[[strong]]"],
          ["depend", "[[dependence]]", "[[dependent|dependable]]"],
          ["[[satisfy]]", "[[satisfaction]]", "satisfied"],
        ],
      },
      {
        kind: "sort",
        instructions: "Which negative prefix does each adjective take?",
        groups: [
          { id: "un", label: "un-" },
          { id: "in", label: "in-" },
          { id: "im", label: "im-" },
          { id: "ir", label: "ir-" },
          { id: "il", label: "il-" },
          { id: "dis", label: "dis-" },
        ],
        items: [
          { text: "reliable", group: "un", form: ["unreliable"] },
          { text: "visible", group: "in", form: ["invisible"] },
          { text: "patient", group: "im", form: ["impatient"] },
          { text: "relevant", group: "ir", form: ["irrelevant"] },
          { text: "legal", group: "il", form: ["illegal"] },
          { text: "honest", group: "dis", form: ["dishonest"] },
          { text: "comfortable", group: "un", form: ["uncomfortable"] },
          { text: "possible", group: "im", form: ["impossible"] },
          { text: "regular", group: "ir", form: ["irregular"] },
          { text: "logical", group: "il", form: ["illogical"] },
          { text: "loyal", group: "dis", form: ["disloyal"] },
          { text: "accurate", group: "in", form: ["inaccurate"] },
        ],
      },
    ],
  }),
  P.lecture("u04-words"),
  P.practice("u04-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "There's been a sharp rise [[in]] unemployment.",
          "Have you found a solution [[to]] the problem?",
          "What's the reason [[for]] the delay?",
          "She has a great deal of respect [[for]] her teachers.",
          "There's no demand [[for]] these products.",
          "His attitude [[to|towards]] work has changed.",
          "Is there any difference [[between]] the two?",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "I need some advice [[*on/for]] buying a house.",
          "The damage [[*to/of]] the roof was serious.",
          "She had no intention [[*of/to]] leaving.",
          "We have an invitation [[*to/for]] their wedding.",
          "There was a sudden increase [[*in/of]] prices.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u04-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "pay back", right: "return money; take revenge" },
          { left: "pay off", right: "pay all of a debt; bring success" },
          { left: "pull down", right: "demolish" },
          { left: "pull in", right: "(of a train) arrive at a station; (of a car) move to the side" },
          { left: "pull through", right: "recover from a serious illness" },
          { left: "pull up", right: "(of a vehicle) stop" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "I'll pay you [[back]] on Friday, I promise.",
          "All that hard work finally paid [[off]] – she got the job.",
          "They're pulling [[down]] the old cinema to build flats.",
          "The train pulled [[in]] exactly on time.",
          "The doctors are confident he'll pull [[through]].",
          "A taxi pulled [[up]] outside the hotel.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u04-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "text",
        text: "Working from home has many [[advantages::ADVANTAGE]], but it also has its [[disadvantages::ADVANTAGE]]. Many people find it [[difficult::DIFFICULTY]] to separate work from family life, and some feel [[isolated::ISOLATE]]. On the other hand, there is more [[flexibility::FLEXIBLE]], and employees save a [[considerable::CONSIDER]] amount of time and money. [[Personally::PERSON]], I think a mix of home and office work gives the best [[results::RESULT]].",
      },
    ],
  }),
  P.practice("u04-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "The news are very bad today.", answers: ["The news is very bad today."] },
          { sentence: "I need an information about the course.", answers: ["I need some information about the course.", "I need information about the course.", "I need a piece of information about the course."] },
          { sentence: "My trousers is too long.", answers: ["My trousers are too long."] },
          { sentence: "We travelled by car to the coast." },
          { sentence: "She gave me two advices.", answers: ["She gave me two pieces of advice."] },
          { sentence: "The Mount Everest is very high.", answers: ["Mount Everest is very high."] },
          { sentence: "He is a very responsable person.", answers: ["He is a very responsible person."] },
        ],
      },
    ],
  }),
  P.practice("u04-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "She decided quickly.", keyword: "decision", before: "She made", after: ".", answers: ["a quick decision"] },
          { source: "Can you give me some advice?", keyword: "piece", before: "Can you give me", after: "advice?", answers: ["a piece of"] },
          { source: "It's impossible to predict the weather here.", keyword: "unpredictable", before: "The weather here", after: ".", answers: ["is unpredictable"] },
          { source: "Everybody in the class passed the exam.", keyword: "all", before: "The students", after: "the exam.", answers: ["all passed"] },
          { source: "He explained the problem clearly.", keyword: "explanation", before: "He gave", after: "of the problem.", answers: ["a clear explanation"] },
        ],
      },
    ],
  }),
  P.practice("u04-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You're returning a faulty item to a shop. Answer as the customer, using the cues.",
        roles: ["Assistant", "You"],
        turns: [
          { role: 0, text: "Good morning. How can I help?" },
          { role: 1, cue: "(buy / a pair of jeans / last week / but the zip is broken)", answers: ["I bought a pair of jeans last week, but the zip is broken"] },
          { role: 0, text: "I'm sorry to hear that. Have you got the receipt?" },
          { role: 1, cue: "(yes / here it is)", answers: ["Yes, here it is"] },
          { role: 0, text: "Would you like an exchange or a refund?" },
          { role: 1, cue: "(prefer / a refund, please)", answers: ["I'd prefer a refund, please", "I would prefer a refund, please"] },
        ],
      },
    ],
  }),
  P.practice("u04-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a review of a restaurant, café or film for a website.",
        brief: "Describe it, say what was good and bad, and recommend it or not. Use a variety of nouns formed with suffixes, and use articles carefully.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "nouns", label: "nouns formed with suffixes (-tion, -ment, -ness, -ity, -ance/-ence)", pattern: "\\b\\w+(tion|sion|ment|ness|ity|ance|ence)s?\\b", min: 3 },
          { id: "adjectives", label: "adjectives formed with suffixes (-ful, -less, -ous, -ive, -able)", pattern: "\\b\\w+(ful|less|ous|ive|able|ible)\\b", min: 2 },
          { id: "negative", label: "a negative prefix (un-, in-, im-, dis-…)", pattern: "\\b(un|in|im|ir|il|dis)\\w{4,}\\b" },
        ],
        model: "Review: The Green Fig\n\nThe Green Fig is a small vegetarian restaurant in the old town, and it has quickly become one of the most popular places in the area. The decoration is simple but attractive, and the atmosphere is relaxed and friendly.\n\nThe food was the highlight of the evening. My mushroom risotto was creative and delicious, and the portions were generous. The selection of desserts is impressive, too.\n\nUnfortunately, the service was disappointing. Our waiter seemed inexperienced, and we waited forty minutes for our main course without any explanation. The noise level was also uncomfortable when the restaurant was full.\n\nIn conclusion, despite the slow service, I would recommend the Green Fig for its quality and value. Booking is essential at weekends.",
      },
    ],
  }),
  P.quiz("u04-quiz", [
    qe("news", "Which is correct?", "Що правильно?", ["The news are good.", "The news is good.", "A news is good.", "The newses are good."], "b"),
    qe("police", "Which is correct?", "Що правильно?", ["The police is coming.", "The police are coming.", "A police are coming.", "Police is coming."], "b"),
    qe("article-unique", "Which needs 'the'?", "Що потребує 'the'?", ["___ Lake Victoria", "___ Netherlands", "___ Mount Fuji", "___ Spain"], "b"),
    qe("prefix", "What is the opposite of 'legal'?", "Який антонім до 'legal'?", ["unlegal", "inlegal", "illegal", "dislegal"], "c"),
    qe("suffix", "Which word is a noun?", "Яке слово — іменник?", ["happily", "happiness", "unhappy", "happier"], "b"),
  ]),
  P.practice("progress-test-2", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "She speaks English ___ than her brother.", options: ["more fluent", "more fluently", "fluentlier"], answer: 1 },
          { prompt: "This is ___ restaurant in the city.", options: ["by far the best", "far the best", "by far best"], answer: 0 },
          { prompt: "The hotel was ___ comfortable.", options: ["absolutely", "very", "utterly"], answer: 1 },
          { prompt: "The more you practise, ___ you'll get.", options: ["better", "the better", "the best"], answer: 1 },
          { prompt: "The police ___ investigating the case.", options: ["is", "are", "has"], answer: 1 },
          { prompt: "He's studying ___ economics at university.", options: ["the", "an", "–"], answer: 2 },
          { prompt: "Can you give me ___ advice?", options: ["an", "some", "a"], answer: 1 },
          { prompt: "His behaviour was completely ___.", options: ["unacceptable", "inacceptable", "disacceptable"], answer: 0 },
          { prompt: "The train pulled ___ at platform 4.", options: ["up", "in", "through"], answer: 1 },
          { prompt: "Look ___! There's a car coming!", options: ["out", "over", "on"], answer: 0 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "My car isn't as fast as yours.", keyword: "than", before: "Your car is", after: "mine.", answers: ["faster than"] },
          { source: "I've never seen such a beautiful beach.", keyword: "most", before: "It's the", after: "I've ever seen.", answers: ["most beautiful beach"] },
          { source: "Could you give me some information?", keyword: "piece", before: "Could you give me", after: "information?", answers: ["a piece of"] },
          { source: "He wasn't successful in his attempt.", keyword: "failed", before: "He", after: "his attempt.", answers: ["failed in"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "[[The]] Alps are covered in snow in winter.",
          "She plays [[the]] guitar in a band.",
          "It was a very [[enjoyable::ENJOY]] evening.",
          "The [[length::LONG]] of the bridge is two kilometres.",
          "He drove [[carelessly::CARE]] and had an accident.",
        ].join("\n"),
      },
    ],
  }),
]);
