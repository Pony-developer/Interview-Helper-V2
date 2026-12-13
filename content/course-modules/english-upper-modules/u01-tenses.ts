import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";

const S = planned("start", englishUpperPlan);
const P = planned("tenses", englishUpperPlan);

export const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";
export const WORD_FORMATION = "Use the word in capitals to form a word that fits the gap.";
export const MISTAKES = "Find and correct the mistakes. Some sentences are correct.";

export const upperStartModule = S.module([
  S.lecture("how-the-course-works"),
  S.practice("placement-check", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "By the time you get this letter, I ___ for New York.", options: ["will leave", "will have left", "have left"], answer: 1 },
          { prompt: "I regret ___ you that your application has been rejected.", options: ["to inform", "informing", "inform"], answer: 0 },
          { prompt: "The film was ___ boring that we left halfway through.", options: ["such", "so", "too"], answer: 1 },
          { prompt: "He ___ have taken your keys – he wasn't even here.", options: ["mustn't", "can't", "needn't"], answer: 1 },
          { prompt: "The bridge is said ___ in the 12th century.", options: ["to build", "to have been built", "being built"], answer: 1 },
          { prompt: "She accused me ___ her diary.", options: ["of reading", "to read", "that I read"], answer: 0 },
          { prompt: "Not until I got home ___ that my wallet was missing.", options: ["I realised", "did I realise", "I did realise"], answer: 1 },
          { prompt: "___ you need any help, please call me.", options: ["Should", "Would", "Unless"], answer: 0 },
          { prompt: "___ the bad weather, the match went ahead.", options: ["Although", "In spite of", "However"], answer: 1 },
          { prompt: "Neither of the answers ___ correct.", options: ["is", "are", "be"], answer: 0 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete each sentence with the correct form of the word in capitals.",
        layout: "lines",
        text: [
          "The museum is closed for [[renovation::RENOVATE]].",
          "It was [[irresponsible::RESPONSIBLE]] of him to leave the children alone.",
          "Her [[performance::PERFORM]] in the final was outstanding.",
          "We need to [[strengthen::STRONG]] the walls before winter.",
        ].join("\n"),
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I've never seen such a beautiful sunset.", keyword: "most", before: "It's the", after: "I've ever seen.", answers: ["most beautiful sunset"] },
          { source: "We only realised the truth when we read the letter.", keyword: "until", before: "It was", after: "the letter that we realised the truth.", answers: ["not until we read"] },
          { source: "It's a pity I didn't take your advice.", keyword: "wish", before: "I", after: "your advice.", answers: ["wish I had taken", "wish I'd taken"] },
        ],
      },
    ],
  }),
]);

export const tensesModule = P.module([
  P.lecture("present-forms-review"),
  P.practice("present-tenses-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct present form.",
        layout: "letter",
        text: "Hi Marta,\n\nThanks for your email – sorry it [[has taken|'s taken::take]] me so long to reply. Things [[are changing|'re changing::change]] fast here. I [[have been working|'ve been working::work]] at the agency for six months now, and I [[have already been|'ve already been::already/be]] promoted once! At the moment we [[are developing|'re developing::develop]] an app for a bank, so I [[am working|'m working::work]] late most evenings. My manager [[seems::seem]] to like my ideas, which [[means::mean]] a lot to me.\n\nHow about you? [[Have you decided::you/decide]] where to study yet?\n\nLove,\nIrene",
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form. Watch out for state verbs and verbs with two meanings.",
        layout: "lines",
        text: [
          "I [[*'m thinking/think]] of selling my car. What do you reckon?",
          "This cake [[*tastes/is tasting]] of cinnamon.",
          "Why [[*are you being/are you]] so rude to her today? It's not like you.",
          "He [[*has owned/has been owning]] that restaurant since 2015.",
          "I [[*'ve been reading/'ve read]] this novel for weeks and I'm only on page 50.",
          "She [[*'s always complaining/always complains]] about her neighbours – it drives me mad!",
          "The company [[*has made/has been making]] three announcements this morning.",
          "I [[*'m seeing/see]] the dentist at three, so I can't meet you.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("past-forms-review"),
  P.practice("past-tenses-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct past form.",
        layout: "text",
        text: "When Laura [[opened::open]] the door of the cottage, she knew immediately that someone [[had been::be]] there. The fire [[was still burning::still/burn]], and two cups of tea [[were standing|stood::stand]] on the table. Someone [[had been sitting::sit]] in her chair – the cushion was still warm. She [[had locked::lock]] every door before she [[left::leave]] that morning, so how [[had they got|did they get::they/get]] in? As she [[was wondering::wonder]] what to do, she [[heard::hear]] footsteps upstairs.",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "When I was little, my grandfather ___ me stories every night.", options: ["would tell", "was telling", "had told"], answer: 0 },
          { prompt: "I ___ glasses, but now I wear contact lenses.", options: ["would wear", "used to wear", "was used to wearing"], answer: 1 },
          { prompt: "She was exhausted because she ___ all night.", options: ["studied", "had been studying", "was studying"], answer: 1 },
          { prompt: "It took me ages to get used to ___ on the left.", options: ["drive", "driving", "have driven"], answer: 1 },
          { prompt: "By the age of ten, Mozart ___ several symphonies.", options: ["wrote", "was writing", "had written"], answer: 2 },
          { prompt: "We ___ dinner when the power went off.", options: ["had", "were having", "had had"], answer: 1 },
        ],
      },
    ],
  }),
  P.lecture("future-forms-review"),
  P.practice("future-tenses-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the most suitable future form.",
        layout: "lines",
        text: [
          "Hurry up! The film [[*is about to/will]] start.",
          "Look at that sky – it [[*'s going to/'ll]] pour with rain.",
          "The Prime Minister [[*is to/is going to be]] visit China next month, a spokesman announced.",
          "Don't phone at eight – we [[*'ll be having/'ll have]] dinner then.",
          "By the end of the year, I [[*'ll have saved/'ll be saving]] enough for a car.",
          "I promise I [[*'ll call/'m calling]] you as soon as I land.",
          "Our flight [[*leaves/will be leaving]] at 6.40, so we must get up early.",
          "This time next month she [[*'ll have been working/'ll work]] here for thirty years.",
        ].join("\n"),
      },
      {
        kind: "prompts",
        instructions: "Look at Ben's plans and write sentences about his future. Use the form given in brackets.",
        example: "(arrangement) meet the bank manager on Monday → He's meeting the bank manager on Monday.",
        card: { title: "Ben's next year", bullets: ["Monday: meet the bank manager (arranged)", "open his own café (his intention)", "by June: finish the renovation", "in July, all day: serve his first customers", "by December: work there for six months"] },
        items: [
          { prompt: "(intention) open his own café", answers: ["He's going to open his own café", "He is going to open his own café", "Ben is going to open his own café"] },
          { prompt: "(future perfect) by June / finish the renovation", answers: ["By June he'll have finished the renovation", "By June he will have finished the renovation"] },
          { prompt: "(future continuous) in July / serve his first customers", answers: ["In July he'll be serving his first customers", "In July he will be serving his first customers"] },
          { prompt: "(future perfect continuous) by December / work there for six months", answers: ["By December he'll have been working there for six months", "By December he will have been working there for six months"] },
        ],
      },
    ],
  }),
  P.practice("time-words-practice", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        text: [
          "I've been waiting [[since]] nine o'clock.",
          "She hasn't replied [[yet]].",
          "I [[still]] don't understand what he meant.",
          "The report must be on my desk [[by]] Friday at the latest.",
          "We stayed in the café [[until]] it stopped raining.",
          "Someone broke in [[while]] we were on holiday.",
          "They've lived there [[for]] decades.",
          "I've [[already]] told you twice!",
        ].join("\n"),
        extra: ["during", "ago"],
      },
      {
        kind: "insert-word",
        instructions: "Put the word in brackets in the correct place.",
        items: [
          { sentence: "Have you been to Peru?", word: "ever", positions: [2] },
          { sentence: "I can't believe you haven't told her.", word: "still", positions: [4] },
          { sentence: "We had eaten when the guests arrived.", word: "already", positions: [2] },
          { sentence: "She has finished her degree.", word: "just", positions: [2] },
          { sentence: "I have seen anything so beautiful.", word: "never", positions: [2] },
        ],
      },
    ],
  }),
  P.practice("tenses-review", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "'Is Sam in?' 'No, he ___ to the gym. He'll be back at six.'", options: ["has been", "has gone", "went"], answer: 1 },
          { prompt: "I ___ him since we left school.", options: ["didn't see", "haven't seen", "don't see"], answer: 1 },
          { prompt: "As soon as she ___ the results, she'll let us know.", options: ["gets", "will get", "is getting"], answer: 0 },
          { prompt: "When we got to the station, the train ___.", options: ["already left", "has already left", "had already left"], answer: 2 },
          { prompt: "Prices ___ steadily over the last few years.", options: ["rose", "have been rising", "are rising"], answer: 1 },
          { prompt: "I can't come on Friday – I ___ my parents.", options: ["visit", "'m visiting", "'ll have visited"], answer: 1 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct tense.",
        layout: "text",
        text: "My grandmother [[was born::be born]] in a small fishing village in 1940. She [[has lived|'s lived::live]] in the same house ever since. When she was young, she [[used to swim|would swim::swim]] in the sea every morning, even in winter. Next year she [[will be|'ll be|is going to be::be]] eighty-five, and by then she [[will have lived|'ll have lived::live]] in that house for over eight decades!",
      },
    ],
  }),
  P.lecture("u01-words"),
  P.practice("u01-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "The shop opens [[at]] nine [[on]] weekdays.",
          "We met [[in]] the summer of 2015.",
          "I'll finish [[by]] the end of the week.",
          "He arrived [[in]] time for the speeches.",
          "The meeting is [[on]] the morning of the 4th.",
          "She was born [[at]] the turn of the century.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct option.",
        layout: "lines",
        text: [
          "The train left [[*on/in]] time, to the minute.",
          "I'll see you [[*in/after]] a week. (a week from now)",
          "She worked late [[during/*for]] three nights in a row.",
          "We haven't spoken [[for/*since]] the wedding.",
          "[[At/*In]] the end, we decided to stay. (finally)",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u01-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "be after", right: "want to get; chase" },
          { left: "be against", right: "oppose" },
          { left: "be off", right: "leave; be cancelled; (food) be bad" },
          { left: "be on", right: "be shown (on TV, at the cinema)" },
          { left: "be up to", right: "be doing (something secret or bad); be someone's decision" },
          { left: "be over", right: "be finished" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "The police are [[after]] the man who robbed the bank.",
          "Most residents are [[against]] the new motorway.",
          "This milk is [[off]]. It smells awful.",
          "What's [[on]] at the cinema tonight?",
          "The children are very quiet. What are they [[up to]]?",
          "Thank goodness the exams are [[over]]!",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u01-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "text",
        text: "Moving abroad was the best [[decision::DECIDE]] I've ever made. At first, the [[differences::DIFFER]] in culture were confusing, and I felt quite [[lonely::LONE]]. But my neighbours were [[extremely::EXTREME]] kind, and their [[friendship::FRIEND]] helped me settle in. Now I speak the language [[fluently::FLUENT]], and I can't imagine living anywhere else. My only [[disappointment::APPOINT]] is the weather!",
      },
    ],
  }),
  P.practice("u01-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "I am knowing him for ten years.", answers: ["I have known him for ten years.", "I've known him for ten years."] },
          { sentence: "When I was a child I would have long hair.", answers: ["When I was a child I used to have long hair.", "When I was a child I had long hair."] },
          { sentence: "I have seen that film last week.", answers: ["I saw that film last week."] },
          { sentence: "She has been living here since three years.", answers: ["She has been living here for three years.", "She's been living here for three years."] },
          { sentence: "I'll phone you when I'll arrive.", answers: ["I'll phone you when I arrive.", "I will phone you when I arrive."] },
          { sentence: "By the time we got there, the film had started." },
          { sentence: "He is used to get up early.", answers: ["He is used to getting up early.", "He's used to getting up early."] },
        ],
      },
    ],
  }),
  P.practice("u01-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It's two years since I last saw Ann.", keyword: "for", before: "I", after: "two years.", answers: ["haven't seen Ann for", "have not seen Ann for", "haven't seen her for"] },
          { source: "Driving on the left is still strange for me.", keyword: "used", before: "I", after: "driving on the left.", answers: ["am not used to", "'m not used to", "am still not used to", "'m still not used to"] },
          { source: "The last time it rained here was in May.", keyword: "since", before: "It", after: "May.", answers: ["hasn't rained here since", "has not rained here since", "hasn't rained since"] },
          { source: "The plane will land in a minute or two.", keyword: "about", before: "The plane", after: "land.", answers: ["is about to"] },
          { source: "When did you start learning Japanese?", keyword: "been", before: "How long", after: "Japanese?", answers: ["have you been learning"] },
          { source: "Tom started work at nine and he's still working now.", keyword: "since", before: "Tom", after: "nine.", answers: ["has been working since", "'s been working since"] },
        ],
      },
    ],
  }),
  P.practice("u01-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You meet a friend you haven't seen for years. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "I can't believe it's you! What have you been doing all these years?" },
          { role: 1, cue: "(live / in Canada / for the last five years)", answers: ["I've been living in Canada for the last five years", "I have been living in Canada for the last five years", "I've lived in Canada for the last five years"] },
          { role: 0, text: "Canada! And what did you do there?" },
          { role: 1, cue: "(work / as a nurse / until last month)", answers: ["I worked as a nurse until last month"] },
          { role: 0, text: "So what are your plans now?" },
          { role: 1, cue: "(start / a new job / next week – it's arranged)", answers: ["I'm starting a new job next week", "I am starting a new job next week"] },
          { role: 0, text: "Great. Will you stay in town for long?" },
          { role: 1, cue: "(by Christmas / find / a flat, I hope)", answers: ["By Christmas I'll have found a flat, I hope", "I hope I'll have found a flat by Christmas", "By Christmas I will have found a flat, I hope", "I hope by Christmas I'll have found a flat"] },
        ],
      },
    ],
  }),
  P.practice("u01-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a letter to an old friend with your news.",
        brief: "Say what you have been doing recently, what happened at an important moment, what your situation is now and what you are planning. Use a wide range of tenses.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "perfect", label: "present perfect (simple or continuous)", pattern: "\\b(have|has|'ve|'s)\\s+(been\\s+)?\\w+(ed|en|wn|lt|ne|ght|ung|ing)\\b" },
          { id: "past-perfect", label: "past perfect", pattern: "\\b(had|'d)\\s+(already\\s+|just\\s+|never\\s+)?(been\\s+)?\\w+(ed|en|wn|lt|ne|ght|ung|ing)\\b" },
          { id: "past-continuous", label: "past continuous", pattern: "\\b(was|were)\\s+\\w+ing\\b" },
          { id: "future", label: "a future form: going to, will, future continuous/perfect", pattern: "\\b(going to|will|'ll|won't)\\b" },
        ],
        model: "Dear Sophie,\n\nIt's been far too long since I last wrote – I'm so sorry! A lot has happened. For the last eight months I've been working for a design company in Lisbon, and I love it.\n\nI'd never thought of moving abroad until last spring. I was walking home one evening when I got a call from a friend who had just started a company here. She was looking for a designer, and two weeks later I was on a plane!\n\nAt the moment I'm sharing a flat with two Portuguese girls, so my Portuguese is improving fast. Next month we're going to travel along the coast, and by the summer I'll have visited every beach in the area.\n\nWhy don't you come and visit? I'll show you around.\n\nLove,\nKate",
      },
    ],
  }),
  P.quiz("u01-quiz", [
    qe("state", "Which sentence is correct?", "Яке речення правильне?", ["I'm owning a small flat.", "I own a small flat.", "I've been owning a small flat.", "I'm own a small flat."], "b"),
    qe("annoy", "Which form expresses annoyance about a habit?", "Яка форма виражає роздратування звичкою?", ["He always loses his keys.", "He's always losing his keys!", "He has always lost his keys.", "He always lost his keys."], "b"),
    qe("would", "Which sentence is NOT correct?", "Яке речення НЕправильне?", ["We would spend summers by the lake.", "We used to spend summers by the lake.", "I would live in Rome as a child.", "I used to live in Rome as a child."], "c"),
    qe("be-to", "'The President is to visit Kyiv.' This is…", "'The President is to visit Kyiv.' Це…", ["a guess", "an official arrangement", "a past habit", "a promise"], "b"),
    qe("future-perfect-cont", "Which sentence stresses duration up to a future point?", "Яке речення наголошує на тривалості до моменту в майбутньому?", ["I'll work here.", "I'll be working here.", "I'll have been working here for ten years.", "I'll have worked here."], "c"),
    qe("still-yet", "Which is correct?", "Що правильно?", ["I yet haven't finished.", "I still haven't finished.", "I haven't still finished.", "I haven't finished still yet."], "b"),
  ]),
]);
