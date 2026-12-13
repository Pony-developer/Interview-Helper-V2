import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("questions-confused-words", englishUpperPlan);

export const questionsUpperModule = P.module([
  P.lecture("questions-answers-upper"),
  P.practice("questions-answers-upper-practice", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the words in order to make questions.",
        items: [
          { words: ["Who", "told", "you", "about", "the", "party?"] },
          { words: ["What", "are", "you", "worried", "about?"] },
          { words: ["Could", "you", "tell", "me", "where", "the", "station", "is?"] },
          { words: ["Haven't", "you", "finished", "yet?"] },
          { words: ["How", "long", "does", "it", "take", "to", "get", "there?"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Add the question tags.",
        layout: "lines",
        text: [
          "You've met my sister, [[haven't you]]?",
          "He never listens, [[does he]]?",
          "I'm right, [[aren't I]]?",
          "Let's take a break, [[shall we]]?",
          "Don't be late, [[will you]]?",
          "Nobody called, [[did they]]?",
          "There's no milk left, [[is there]]?",
          "She'd already left, [[hadn't she]]?",
        ].join("\n"),
      },
    ],
  }),
  P.practice("short-answers-practice", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Respond naturally with short answers, so/neither and I think so / I hope not.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Have you ever been to Iceland?" },
          { role: 1, cue: "(short answer: yes)", answers: ["Yes, I have"] },
          { role: 0, text: "I loved it. I didn't like the food, though." },
          { role: 1, cue: "(agree: me neither)", answers: ["Neither did I", "Nor did I", "Me neither"] },
          { role: 0, text: "I'm thinking of going back next summer." },
          { role: 1, cue: "(agree: me too)", answers: ["So am I", "Me too"] },
          { role: 0, text: "Do you think it'll be expensive?" },
          { role: 1, cue: "(probably yes)", answers: ["I think so", "I expect so", "I suppose so"] },
          { role: 0, text: "Will the flights be cancelled again?" },
          { role: 1, cue: "(you don't want that)", answers: ["I hope not"] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct response.",
        layout: "dialogue",
        text: [
          "A: I can't swim.",
          "B: [[*Neither can I./So can I.]]",
          "A: She's going to be late again.",
          "B: [[*I'm afraid so./I'm afraid it.]]",
          "A: Do you like jazz?",
          "B: [[*Yes, I do./Yes, I like.]]",
          "A: I've finished my report.",
          "B: [[*Have you? Well done!/Did you? Well done!]]",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("words-often-confused"),
  P.practice("words-confused-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "Can you [[*lend/borrow]] me ten euros?",
          "Could I [[*borrow/lend]] your umbrella?",
          "Prices [[*rose/raised]] sharply last year.",
          "The company [[*raised/rose]] its prices.",
          "I'm going to [[*lie/lay]] down for an hour.",
          "Please [[*lay/lie]] the books on the table.",
          "[[*Remind/Remember]] me to call Mum tonight.",
          "Thieves [[*robbed/stole]] the bank.",
          "Thieves [[*stole/robbed]] two paintings.",
          "Can you [[*tell/say]] me the time?",
          "We need to [[*make/do]] a decision.",
          "Have you [[*done/made]] your homework?",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the words with their meanings.",
        pairs: [
          { left: "bring", right: "carry towards the speaker" },
          { left: "take", right: "carry away from the speaker" },
          { left: "fetch", right: "go somewhere and come back with sth" },
          { left: "sensible", right: "showing good judgement" },
          { left: "sensitive", right: "easily upset; aware of others' feelings" },
          { left: "economic", right: "relating to the economy" },
          { left: "economical", right: "not wasting money" },
        ],
      },
    ],
  }),
  P.lecture("u12-words"),
  P.practice("u12-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Complete with do or make in the correct form.",
        layout: "lines",
        reuse: true,
        text: [
          "Could you [[do]] me a favour?",
          "He [[made]] a lot of mistakes in the test.",
          "We need to [[make]] an appointment with the doctor.",
          "I [[did]] my best, but it wasn't enough.",
          "She's [[making]] progress with her Spanish.",
          "Exercise [[does]] you good.",
          "Stop [[making]] so much noise!",
        ].join("\n"),
        extra: ["doing"],
      },
      {
        kind: "pick-word",
        instructions: "Choose do or make.",
        layout: "lines",
        text: [
          "Who's going to [[*do/make]] the washing-up?",
          "Let's [[*make/do]] a list of what we need.",
          "The storm [[*did/made]] a lot of damage.",
          "He [[*made/did]] an excuse and left.",
          "I'll [[*do/make]] some research before I decide.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u12-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "turn away", right: "not allow somebody to enter" },
          { left: "turn down", right: "refuse an offer; reduce the volume" },
          { left: "turn in", right: "give somebody to the police; go to bed" },
          { left: "turn into", right: "change into, become" },
          { left: "turn up", right: "arrive, appear; increase the volume" },
          { left: "turn out", right: "prove to be; produce" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "The club was full, so they turned us [[away]].",
          "She turned [[down]] the job because the salary was too low.",
          "The thief turned himself [[in]] to the police.",
          "The caterpillar turned [[into]] a beautiful butterfly.",
          "Only ten people turned [[up]] for the meeting.",
          "It turned [[out]] that we had met before.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u12-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "The interviewer asked some very [[personal::PERSON]] questions.",
          "I'd like to make an [[enquiry|inquiry::ENQUIRE]] about your courses.",
          "Her [[response::RESPOND]] was short and polite.",
          "There was some [[confusion::CONFUSE]] about the date.",
          "He gave a [[misleading::LEAD]] answer to avoid the truth.",
          "We apologise for any [[inconvenience::CONVENIENT]].",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u12-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "Who did tell you that?", answers: ["Who told you that?"] },
          { sentence: "Can you tell me where is the bank?", answers: ["Can you tell me where the bank is?"] },
          { sentence: "She's French, doesn't she?", answers: ["She's French, isn't she?"] },
          { sentence: "I'm late, aren't I?" },
          { sentence: "Can you borrow me your pen?", answers: ["Can you lend me your pen?", "Can I borrow your pen?"] },
          { sentence: "He said me the truth.", answers: ["He told me the truth.", "He said the truth to me."] },
          { sentence: "I must do a phone call.", answers: ["I must make a phone call."] },
        ],
      },
    ],
  }),
  P.practice("u12-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Where is the nearest pharmacy?", keyword: "know", before: "Do you", after: "pharmacy is?", answers: ["know where the nearest"] },
          { source: "Who is the owner of this car?", keyword: "belong", before: "Who does this car", after: "?", answers: ["belong to"] },
          { source: "Could I use your phone, please?", keyword: "lend", before: "Could you", after: "phone, please?", answers: ["lend me your"] },
          { source: "Don't let me forget to buy milk.", keyword: "remind", before: "Please", after: "buy milk.", answers: ["remind me to"] },
          { source: "She has improved her English a lot.", keyword: "progress", before: "She has made", after: "her English.", answers: ["a lot of progress in", "great progress in", "a lot of progress with"] },
        ],
      },
    ],
  }),
  P.practice("u12-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You're interviewing a candidate for a job. Ask the questions as B, using the cues.",
        roles: ["Candidate", "You"],
        turns: [
          { role: 1, cue: "(ask / how long / work / in your current job)", answers: ["How long have you worked in your current job", "How long have you been working in your current job"] },
          { role: 0, text: "About four years." },
          { role: 1, cue: "(polite, indirect / could you tell me / why you want to leave)", answers: ["Could you tell me why you want to leave"] },
          { role: 0, text: "I'm looking for new challenges." },
          { role: 1, cue: "(subject question / what / make you / choose our company)", answers: ["What made you choose our company"] },
          { role: 0, text: "Your work on renewable energy." },
          { role: 1, cue: "(check with a tag / you can start in May)", answers: ["You can start in May, can't you"] },
        ],
      },
    ],
  }),
  P.practice("u12-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a formal email to a language school asking for information about a course.",
        brief: "Introduce yourself, explain what you want, and ask several questions — most of them indirect (I would like to know…, Could you tell me…). End politely.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "indirect", label: "indirect questions (I would like to know, Could you tell me, I wonder…)", pattern: "\\b(I would like to know|I'd like to know|Could you (please )?tell me|Could you let me know|I wonder|I was wondering|Would you mind telling me)\\b", min: 2 },
          { id: "if-whether", label: "if / whether in an indirect question", pattern: "\\b(if|whether)\\b" },
          { id: "formal", label: "a formal ending (I look forward to…, Yours faithfully/sincerely)", pattern: "\\b(look forward to|Yours faithfully|Yours sincerely|Kind regards)\\b" },
        ],
        model: "Dear Sir or Madam,\n\nI am writing to enquire about the advanced English course advertised on your website. I am a software developer from Kyiv, and I need to improve my business English for my job.\n\nI would like to know when the next course starts and how many students there are in each class. Could you also tell me whether the course includes preparation for an official exam? I am particularly interested in presentation skills, so I wonder if there are any lessons focusing on speaking in public.\n\nIn addition, could you let me know if accommodation with a host family can be arranged, and how much it costs per week? Finally, I would be grateful if you could tell me what the payment options are.\n\nI look forward to hearing from you.\n\nYours faithfully,\nOleh Kovalenko",
      },
    ],
  }),
  P.quiz("u12-quiz", [
    qe("subject-q", "Which question asks about the subject?", "Яке запитання — до підмета?", ["Who did you see?", "Who saw you?", "Who you saw?", "Who did see you?"], "b"),
    qe("tag-never", "'He never phones, ___?'", "'He never phones, ___?'", ["doesn't he", "does he", "isn't he", "did he"], "b"),
    qe("hope-not", "'Will it rain?' — You don't want it to. You say…", "'Will it rain?' — Ви цього не хочете. Ви кажете…", ["I don't hope so.", "I hope not.", "I hope no.", "I'm not hoping."], "b"),
    qe("rob-steal", "Which is correct?", "Що правильно?", ["They stole the bank.", "They robbed the money.", "They robbed the bank.", "They stole the bank of money."], "c"),
    qe("lie-lay", "Which is correct?", "Що правильно?", ["I'm going to lay down.", "I'm going to lie down.", "I'm going to lain down.", "I'm going to laid down."], "b"),
  ]),
  P.practice("progress-test-6", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "He hurt ___ playing football.", options: ["him", "himself", "his"], answer: 1 },
          { prompt: "I'd like a coffee. Would you like ___?", options: ["it", "one", "some one"], answer: 1 },
          { prompt: "___ of my parents speaks English. They only speak Polish.", options: ["Either", "Neither", "None"], answer: 1 },
          { prompt: "There's ___ point in waiting – the shop's closed.", options: ["a little", "little", "few"], answer: 1 },
          { prompt: "___ student has their own locker.", options: ["All", "Every", "Both"], answer: 1 },
          { prompt: "Can you tell me what time ___?", options: ["does the film start", "the film starts", "starts the film"], answer: 1 },
          { prompt: "You've been to Rome, ___?", options: ["haven't you", "didn't you", "weren't you"], answer: 0 },
          { prompt: "'I don't like horror films.' '___.'", options: ["So do I", "Neither do I", "Neither I do"], answer: 1 },
          { prompt: "Could you ___ me your bike?", options: ["borrow", "lend", "rent"], answer: 1 },
          { prompt: "She turned ___ the offer.", options: ["down", "up", "into"], answer: 0 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Both my brothers are married.", keyword: "of", before: "", after: "my brothers are married.", answers: ["Both of"] },
          { source: "Where does she live? Do you know?", keyword: "where", before: "Do you know", after: "?", answers: ["where she lives"] },
          { source: "I'll go and get the car.", keyword: "fetch", before: "I'll", after: "car.", answers: ["go and fetch the", "fetch the"] },
          { source: "Hardly anybody came to the party.", keyword: "few", before: "Very", after: "to the party.", answers: ["few people came"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "Help [[yourself|yourselves]] to anything in the fridge.",
          "None of the money [[was]] recovered.",
          "Let's go for a walk, [[shall we]]?",
          "Who [[broke::break]] the window?",
          "She [[made]] a mistake in the report.",
        ].join("\n"),
      },
    ],
  }),
]);
