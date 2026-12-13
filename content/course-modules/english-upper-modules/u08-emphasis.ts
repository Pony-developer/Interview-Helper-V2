import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("emphasis-inversion", englishUpperPlan);

export const emphasisModule = P.module([
  P.lecture("emphasis-cleft"),
  P.practice("cleft-sentences-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences to stress the words in bold.",
        items: [
          { source: "**Alexander Fleming** discovered penicillin.", lead: "It was ___ discovered penicillin.", answers: ["Alexander Fleming who", "Alexander Fleming that"] },
          { source: "I lost my keys **in the park**.", lead: "It was ___ I lost my keys.", answers: ["in the park that", "in the park where"] },
          { source: "I need **a long holiday**.", lead: "What I need ___.", answers: ["is a long holiday"] },
          { source: "His rudeness annoyed me.", lead: "What annoyed me ___.", answers: ["was his rudeness"] },
          { source: "I apologised to her, I promise. (Stress that it really happened.)", lead: "I ___ to her, I promise.", answers: ["did apologise", "did apologize"] },
          { source: "We only want **a quiet life**.", lead: "All we want ___.", answers: ["is a quiet life"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Tom broke the window, not Sam.", keyword: "was", before: "It", after: "broke the window, not Sam.", answers: ["was Tom who", "was Tom that"] },
          { source: "I really love the peace and quiet of the countryside.", keyword: "what", before: "The peace and quiet is", after: "about the countryside.", answers: ["what I really love", "what I love"] },
          { source: "We didn't realise the danger until later.", keyword: "only", before: "It was", after: "we realised the danger.", answers: ["only later that"] },
          { source: "You need to rest.", keyword: "thing", before: "The", after: "is to rest.", answers: ["thing you need", "thing that you need"] },
        ],
      },
    ],
  }),
  P.lecture("inversion"),
  P.practice("inversion-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences, starting with the words given.",
        items: [
          { source: "I have never seen such a mess.", lead: "Never ___ such a mess.", answers: ["have I seen"] },
          { source: "We had just sat down when the phone rang.", lead: "No sooner ___ than the phone rang.", answers: ["had we sat down"] },
          { source: "She rarely visits her parents.", lead: "Rarely ___ her parents.", answers: ["does she visit"] },
          { source: "He not only sings but he also writes the songs.", lead: "Not only ___ but he also writes the songs.", answers: ["does he sing"] },
          { source: "I didn't understand the problem until I read the report.", lead: "Not until I read the report ___ the problem.", answers: ["did I understand"] },
          { source: "If I had known, I would have come.", lead: "Had ___, I would have come.", answers: ["I known"] },
          { source: "If you should need anything, call me.", lead: "Should ___, call me.", answers: ["you need anything"] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct option.",
        layout: "lines",
        text: [
          "Little [[*did they know/they knew]] that they were being watched.",
          "Hardly had I closed my eyes [[*when/than]] the alarm went off.",
          "Only then [[*did I realise/I realised]] my mistake.",
          "Under no circumstances [[*should you/you should]] open this door.",
          "'I'm tired.' 'So [[*am I/I am]].'",
          "'I didn't like the film.' '[[*Neither did I/Neither I did]].'",
          "Were [[*I/I were]] you, I'd accept the offer.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("emphasis-review", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the words in the correct order.",
        items: [
          { words: ["Seldom", "have", "I", "heard", "such", "nonsense."] },
          { words: ["What", "we", "need", "is", "more", "time."] },
          { words: ["It", "was", "my", "sister", "who", "found", "the", "keys."] },
          { words: ["Not", "once", "did", "he", "say", "thank", "you."] },
        ],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "Never I have seen such a beautiful place.", answers: ["Never have I seen such a beautiful place."] },
          { sentence: "No sooner had we arrived when it started to rain.", answers: ["No sooner had we arrived than it started to rain.", "Hardly had we arrived when it started to rain."] },
          { sentence: "What I need it is a holiday.", answers: ["What I need is a holiday."] },
          { sentence: "It was John who called you." },
          { sentence: "Not only she is clever, but she is also kind.", answers: ["Not only is she clever, but she is also kind."] },
          { sentence: "I do like your new haircut!" },
        ],
      },
    ],
  }),
  P.lecture("u08-words"),
  P.practice("u08-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "[[Under]] no circumstances should you leave the building.",
          "[[On]] no account must the door be left open.",
          "[[In]] no way is this my fault.",
          "[[At]] no time did he mention the money.",
          "[[In]] addition to the fee, you must pay a deposit.",
          "[[With]] regard to your letter, we will reply shortly.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "[[*On/In]] behalf of the company, I would like to thank you.",
          "[[*In/On]] accordance with the rules, the match was cancelled.",
          "[[*By/With]] means of a rope, they climbed down.",
          "[[*In/At]] spite of the rain, the concert went ahead.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u08-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "make out", right: "see or hear with difficulty; understand" },
          { left: "make up", right: "invent; become friends again; form" },
          { left: "make up for", right: "compensate for" },
          { left: "make for", right: "move towards" },
          { left: "make off (with)", right: "escape (with something stolen)" },
          { left: "make into", right: "change something into something else" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "I couldn't make [[out]] the words on the old sign.",
          "Women make [[up]] half of the workforce.",
          "Nothing can make [[up for]] the time we lost.",
          "When the storm started, we made [[for]] the nearest shelter.",
          "The burglars made [[off]] with the jewellery.",
          "They made the old barn [[into]] a holiday home.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u08-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "Under no [[circumstances::CIRCUMSTANCE]] should you share your password.",
          "It was an [[extraordinary::ORDINARY]] achievement.",
          "Never before had I felt such [[relief::RELIEVE]].",
          "What [[impressed::IMPRESS]] me most was her honesty.",
          "Rarely have I met such a [[generous::GENEROSITY]] person.",
          "His [[insistence::INSIST]] on punctuality annoyed everyone.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u08-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "Rarely we go to the cinema these days.", answers: ["Rarely do we go to the cinema these days."] },
          { sentence: "Only after the meeting I understood the problem.", answers: ["Only after the meeting did I understand the problem."] },
          { sentence: "It was her that she told me.", answers: ["It was her who told me.", "It was she who told me.", "It was her that told me."] },
          { sentence: "Hardly had I arrived when the meeting started." },
          { sentence: "So I am.", answers: ["So am I."] },
          { sentence: "Little he knew what was about to happen.", answers: ["Little did he know what was about to happen."] },
        ],
      },
    ],
  }),
  P.practice("u08-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I've never been so embarrassed.", keyword: "have", before: "Never", after: "so embarrassed.", answers: ["have I been"] },
          { source: "As soon as I got home, it started to snow.", keyword: "sooner", before: "No", after: "home than it started to snow.", answers: ["sooner had I got", "sooner had I arrived", "sooner had I gotten"] },
          { source: "She didn't say a word all evening.", keyword: "once", before: "Not", after: "say a word all evening.", answers: ["once did she"] },
          { source: "The weather spoiled our holiday.", keyword: "that", before: "It was the weather", after: "our holiday.", answers: ["that spoiled", "that spoilt"] },
          { source: "If you had told me, I would have helped.", keyword: "had", before: "", after: "me, I would have helped.", answers: ["Had you told"] },
        ],
      },
    ],
  }),
  P.practice("u08-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Your colleague has got the facts wrong. Correct them politely, using emphasis, as B.",
        roles: ["Colleague", "You"],
        turns: [
          { role: 0, text: "So Mark lost the client's files, didn't he?" },
          { role: 1, cue: "(it / be / Anna who / lose them, not Mark)", answers: ["It was Anna who lost them, not Mark", "No, it was Anna who lost them, not Mark", "It was Anna that lost them, not Mark"] },
          { role: 0, text: "Oh. And they were lost on Monday?" },
          { role: 1, cue: "(it / be / on Friday that…)", answers: ["It was on Friday that they were lost", "No, it was on Friday that they were lost"] },
          { role: 0, text: "Well, you never told me about it." },
          { role: 1, cue: "(emphatic do / tell you – in the meeting)", answers: ["I did tell you – in the meeting", "I did tell you in the meeting", "But I did tell you – in the meeting"] },
          { role: 0, text: "Hmm. What do we need now?" },
          { role: 1, cue: "(what we need / be / a new backup system)", answers: ["What we need is a new backup system", "What we need now is a new backup system"] },
        ],
      },
    ],
  }),
  P.practice("u08-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a short speech for an award ceremony thanking a colleague or teacher.",
        brief: "Formal speeches often use emphasis and inversion for effect. Use at least one cleft sentence and one sentence with inversion.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "cleft", label: "a cleft sentence (It was … who/that, What … is/was)", pattern: "\\b(It (is|was) [^.]{1,40}\\b(who|that)\\b|What [^.]{1,40}\\b(is|was)\\b)" },
          { id: "inversion", label: "inversion after a negative or restrictive word (Never have I…, Not only did…, Rarely…)", pattern: "\\b(Never|Rarely|Seldom|Not only|No sooner|Hardly|Little|Only then|Not until|Not once|Under no circumstances|At no time)\\b[^.]{0,30}\\b(have|has|had|did|does|do|is|was|were|are|can|could|will|would|should)\\s+(I|we|you|he|she|they|it)\\b" },
          { id: "emphatic", label: "emphatic do/does/did", pattern: "\\b(do|does|did)\\s+(\\w+ly\\s+)?(believe|want|hope|think|appreciate|thank|love|remember|admire|mean|know|feel)\\b" },
        ],
        model: "Ladies and gentlemen,\n\nIt is a great honour to present this award to Mrs Elena Kovac, who has taught at our school for thirty years.\n\nNever have I met a teacher with so much patience. Not only did she teach us mathematics, but she also taught us how to think. It was Mrs Kovac who started the chess club, and it was she who stayed late every Friday to help students who were struggling.\n\nWhat I remember most is her kindness. When I failed my first exam, she did not criticise me. Instead, she sat with me for an hour and showed me where I had gone wrong. Rarely does one person change so many lives.\n\nMrs Kovac, we do appreciate everything you have done. Thank you.",
      },
    ],
  }),
  P.quiz("u08-quiz", [
    qe("cleft", "Which sentence emphasises the person?", "Яке речення наголошує на особі?", ["Tom fixed it.", "It was Tom who fixed it.", "Tom did fix it.", "What Tom fixed was it."], "b"),
    qe("inversion", "Which is correct?", "Що правильно?", ["Rarely I have seen such talent.", "Rarely have I seen such talent.", "Rarely seen have I such talent.", "Rarely I seen have such talent."], "b"),
    qe("no-sooner", "'No sooner had we left ___ it began to rain.'", "'No sooner had we left ___ it began to rain.'", ["when", "than", "that", "then"], "b"),
    qe("so-neither", "'I can't swim.' — '___.'", "'I can't swim.' — '___.'", ["So can I.", "Neither can I.", "Neither I can.", "So I can't."], "b"),
    qe("conditional-inversion", "Which means 'If I had known'?", "Що означає 'If I had known'?", ["Had I known", "Have I known", "Did I know", "Knew I"], "a"),
  ]),
  P.practice("progress-test-4", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "He told me that he ___ the film the week before.", options: ["saw", "has seen", "had seen"], answer: 2 },
          { prompt: "She asked me where ___.", options: ["did I work", "I worked", "do I work"], answer: 1 },
          { prompt: "He apologised ___ late.", options: ["to be", "for being", "being"], answer: 1 },
          { prompt: "She suggested ___ a taxi.", options: ["to take", "taking", "us to take"], answer: 1 },
          { prompt: "They accused him ___ lying.", options: ["of", "for", "about"], answer: 0 },
          { prompt: "Never ___ such a beautiful sunset.", options: ["I have seen", "have I seen", "I saw"], answer: 1 },
          { prompt: "It was the noise ___ kept me awake.", options: ["what", "that", "which it"], answer: 1 },
          { prompt: "___ I need is a good night's sleep.", options: ["That", "What", "It"], answer: 1 },
          { prompt: "Hardly had we started ___ the lights went out.", options: ["than", "when", "then"], answer: 1 },
          { prompt: "I can't keep ___ with all the emails.", options: ["on", "up", "off"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'Don't touch anything,' the officer told us.", keyword: "not", before: "The officer told", after: "anything.", answers: ["us not to touch"] },
          { source: "'I'll help you move,' said Kim.", keyword: "offered", before: "Kim", after: "me move.", answers: ["offered to help"] },
          { source: "I only realised the truth later.", keyword: "until", before: "Not", after: "realise the truth.", answers: ["until later did I"] },
          { source: "Her smile is what I remember most.", keyword: "it", before: "", after: "I remember most.", answers: ["It is her smile that"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "She told me that she [[would|'d]] call me the following day.",
          "He wanted to know [[if|whether]] I had finished.",
          "Rarely [[do|does|did]] you see such skill in a young player.",
          "Not only [[did]] he forget my birthday, but he also forgot our anniversary.",
          "It was in 1969 [[that|when]] people first walked on the Moon.",
        ].join("\n"),
      },
    ],
  }),
]);
