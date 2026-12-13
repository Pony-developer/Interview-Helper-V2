import { planned, qe } from "./shared";

const P = planned("reported-speech");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const reportedSpeechModule = P.module([
  P.lecture("reported-statements"),
  P.practice("reported-statements-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Report what people said. Change tenses, pronouns and time words.",
        items: [
          { source: "'I'm tired,' Sam said.", lead: "Sam said (that) ___.", answers: ["he was tired"] },
          { source: "'We're leaving tomorrow,' they told me.", lead: "They told me (that) ___.", answers: ["they were leaving the next day", "they were leaving the following day", "they were leaving the day after"] },
          { source: "'I've lost my keys,' Ann said.", lead: "Ann said (that) ___.", answers: ["she had lost her keys"] },
          { source: "'I saw Tom yesterday,' Mia said.", lead: "Mia said (that) ___.", answers: ["she had seen Tom the day before", "she had seen Tom the previous day"] },
          { source: "'I will call you,' he said to me.", lead: "He told me (that) ___.", answers: ["he would call me"] },
          { source: "'I can't come today,' Lucy said.", lead: "Lucy said (that) ___.", answers: ["she couldn't come that day", "she could not come that day"] },
          { source: "'The Earth goes round the Sun,' the teacher said.", lead: "The teacher said (that) ___.", answers: ["the Earth goes round the Sun", "the Earth went round the Sun"] },
        ],
      },
      {
        kind: "table",
        instructions: "Complete the table of changes in reported speech.",
        columns: ["Direct speech", "Reported speech"],
        rows: [
          ["present simple: 'I work'", "[[=past simple: he worked]]"],
          ["present continuous: 'I'm working'", "past continuous: he [[was working]]"],
          ["present perfect: 'I've worked'", "past perfect: he [[had worked]]"],
          ["past simple: 'I worked'", "past perfect: he [[had worked]]"],
          ["will: 'I'll work'", "he [[would work]]"],
          ["can: 'I can work'", "he [[could work]]"],
          ["now", "[[then]]"],
          ["today", "[[that day]]"],
          ["tomorrow", "[[the next day|the following day|the day after]]"],
          ["yesterday", "[[the day before|the previous day]]"],
          ["here", "[[there]]"],
          ["this", "[[that]]"],
        ],
      },
    ],
  }),
  P.lecture("reported-questions"),
  P.practice("reported-questions-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Turn the questions into reported questions.",
        items: [
          { source: "'Where do you live?' I asked her.", lead: "I asked her ___.", answers: ["where she lived"] },
          { source: "'How old will you be on your next birthday?' he asked me.", lead: "He asked me ___.", answers: ["how old I would be on my next birthday"] },
          { source: "'Do you like playing football?' John asked us.", lead: "John asked us ___.", answers: ["if we liked playing football", "whether we liked playing football"] },
          { source: "'Who called you today?' she asked.", lead: "She asked ___.", answers: ["who had called me that day", "who had called me today"] },
          { source: "'Can you speak a foreign language?' she asked him.", lead: "She asked him ___.", answers: ["if he could speak a foreign language", "whether he could speak a foreign language"] },
          { source: "'Have you been to the British Museum?' Marion asked them.", lead: "Marion asked them ___.", answers: ["if they had been to the British Museum", "whether they had been to the British Museum"] },
        ],
      },
      {
        kind: "unscramble",
        instructions: "Put the words in order to make reported questions.",
        items: [
          { words: ["She", "asked", "me", "where", "the", "station", "was."] },
          { words: ["He", "wanted", "to", "know", "if", "I", "was", "married."] },
          { words: ["They", "asked", "us", "what", "time", "the", "film", "started."] },
          { words: ["I", "wondered", "whether", "she", "had", "got", "my", "message."] },
        ],
      },
    ],
  }),
  P.lecture("reported-commands"),
  P.practice("reported-commands-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Fill in the gaps with the introductory verbs in the correct form: ask, tell, order, beg, suggest.",
        layout: "lines",
        text: [
          "'Please visit me in hospital,' Joan said to Colin. → Joan [[asked]] Colin to visit her in hospital.",
          "'Let's eat out this evening,' Paul said. → Paul [[suggested]] eating out that evening.",
          "'Please, please be careful,' she said to him. → She [[begged]] him to be careful.",
          "'Don't go near the fire,' Dad said to us. → Dad [[told]] us not to go near the fire.",
          "'Be quiet!' the officer said to the soldiers. → The officer [[ordered|told]] the soldiers to be quiet.",
        ].join("\n"),
      },
      {
        kind: "rewrite",
        instructions: "Report the commands, requests and suggestions.",
        items: [
          { source: "'Open the window, please,' she said to him.", lead: "She asked him ___.", answers: ["to open the window"] },
          { source: "'Don't touch that!' Mum said to me.", lead: "Mum told me ___.", answers: ["not to touch that", "not to touch it"] },
          { source: "'Stop!' the guard said to the driver.", lead: "The guard ordered the driver ___.", answers: ["to stop"] },
          { source: "'Shall we go for a walk?' he said.", lead: "He suggested ___.", answers: ["going for a walk", "that we go for a walk", "that we should go for a walk"] },
          { source: "'How about going for a drive?' Mother said.", lead: "Mother suggested ___.", answers: ["going for a drive", "that we go for a drive", "that we should go for a drive"] },
        ],
      },
    ],
  }),
  P.lecture("introductory-verbs"),
  P.practice("introductory-verbs-practice", {
    sections: [
      {
        kind: "match",
        instructions: "Match each direct sentence with the best reporting verb.",
        pairs: [
          { left: "'I'll help you, I promise.'", right: "promise" },
          { left: "'No, I won't do it.'", right: "refuse" },
          { left: "'Shall I carry your bag?'", right: "offer" },
          { left: "'Don't swim there – it's dangerous.'", right: "warn" },
          { left: "'You took my money!'", right: "accuse" },
          { left: "'I'm sorry I'm late.'", right: "apologise" },
          { left: "'Yes, you're right.'", right: "agree" },
          { left: "'You should see a doctor.'", right: "advise" },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'I'll pay you back next week,' Tom said to me.", keyword: "promised", before: "Tom", after: "back the following week.", answers: ["promised to pay me"] },
          { source: "'No, I won't lend you my car,' Dad said.", keyword: "refused", before: "Dad", after: "his car.", answers: ["refused to lend me"] },
          { source: "'You broke the vase!' Mum said to my brother.", keyword: "accused", before: "Mum", after: "the vase.", answers: ["accused my brother of breaking", "accused him of breaking"] },
          { source: "'I'm sorry I forgot your birthday,' she said.", keyword: "apologised", before: "She", after: "my birthday.", answers: ["apologised for forgetting", "apologised for having forgotten"] },
          { source: "'If I were you, I'd take the job,' he said to me.", keyword: "advised", before: "He", after: "the job.", answers: ["advised me to take"] },
        ],
      },
    ],
  }),
  P.lecture("u10-words"),
  P.practice("u10-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "She accused me [[of]] lying.",
          "He apologised [[for]] the delay.",
          "They insisted [[on]] paying.",
          "The boss blamed me [[for]] the mistake.",
          "She congratulated him [[on]] his new job.",
          "He complained [[about|of]] the noise.",
          "I warned them [[about|against]] the danger.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "She thanked us [[*for/of]] the flowers.",
          "He boasted [[*about/for]] his new car.",
          "They agreed [[*with/to]] me about the plan.",
          "She reminded me [[for/*of]] my grandmother.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u10-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "give up", right: "stop doing something; stop trying" },
          { left: "give away", right: "give for free; reveal a secret" },
          { left: "give back", right: "return" },
          { left: "give in", right: "surrender; hand in (homework)" },
          { left: "give off", right: "send out (a smell, heat, light)" },
        ],
        extra: ["give a lift"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "My father gave [[up]] smoking ten years ago.",
          "She gave [[away]] all her old clothes to charity.",
          "Please give me [[back]] my pen when you've finished.",
          "The rebels finally gave [[in]].",
          "These flowers give [[off]] a lovely smell.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u10-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'Where is the post office?' she asked me.", keyword: "where", before: "She asked me", after: "was.", answers: ["where the post office"] },
          { source: "'Don't be late,' the teacher said to us.", keyword: "told", before: "The teacher", after: "late.", answers: ["told us not to be"] },
          { source: "'Let's go to the cinema,' said Kate.", keyword: "going", before: "Kate", after: "to the cinema.", answers: ["suggested going"] },
          { source: "'Are you hungry?' Mum asked me.", keyword: "if", before: "Mum asked", after: "hungry.", answers: ["me if I was", "me if I were"] },
          { source: "'I'm sorry I broke your glasses,' he said to me.", keyword: "for", before: "He apologised", after: "my glasses.", answers: ["for breaking", "for having broken"] },
        ],
      },
    ],
  }),
  P.practice("u10-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Your friend missed a phone call from Jo. Report what Jo said, as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Did Jo call? What did she say?" },
          { role: 1, cue: "(Jo: 'I'm in London.')", answers: ["She said she was in London", "She said that she was in London"] },
          { role: 0, text: "Really? What else?" },
          { role: 1, cue: "(Jo: 'I've got a new job.')", answers: ["She said she had got a new job", "She said that she had got a new job", "She told me she had got a new job"] },
          { role: 0, text: "Wow! Did she ask about me?" },
          { role: 1, cue: "(Jo: 'Is Alex free on Saturday?')", answers: ["She asked if you were free on Saturday", "She asked whether you were free on Saturday", "She asked me if you were free on Saturday"] },
          { role: 0, text: "I am! Anything else?" },
          { role: 1, cue: "(Jo: 'Call me tonight.')", answers: ["She asked you to call her tonight", "She told you to call her tonight", "She asked you to call her that night"] },
        ],
      },
    ],
  }),
  P.practice("u10-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Yesterday you had a job interview. Write an email to a friend about it, reporting what was said.",
        brief: "Report statements, questions and requests. Use different reporting verbs: say, tell, ask, want to know, explain, suggest, promise.\n\nWrite 100–160 words.",
        minWords: 100,
        maxWords: 160,
        checks: [
          { id: "said-told", label: "reported statements with said or told", pattern: "\\b(said|told)\\b", min: 2 },
          { id: "questions", label: "a reported question: asked / wanted to know + if, whether or a question word", pattern: "\\b(asked|wanted to know|wondered)\\b[^.]{0,30}\\b(if|whether|what|where|why|how|when|who)\\b" },
          { id: "verbs", label: "another reporting verb: explain, suggest, promise, offer, advise…", pattern: "\\b(explained|suggested|promised|offered|advised|agreed|refused|warned|reminded)\\b" },
        ],
        model: "Hi Ben,\n\nI had my interview at the design studio yesterday! The manager was really friendly. First she asked me why I wanted the job, and I told her that I had always loved working with colours. Then she wanted to know if I had any experience. I explained that I had worked on a few projects at university and showed her my portfolio.\n\nShe said that the team was small and that everyone worked closely together. She also asked whether I could start in June. I said I could. At the end she promised that she would call me within a week, and she suggested that I visit the office again to meet the team.\n\nFingers crossed!\nAnna",
      },
    ],
  }),
  P.quiz("u10-quiz", [
    qe("say-tell", "Which is correct?", "Що правильно?", ["He said me he was tired.", "He told me he was tired.", "He told he was tired.", "He said to me that he is tired yesterday."], "b"),
    qe("backshift", "'I am working,' she said. → She said she ___.", "'I am working,' she said. → She said she ___.", ["is working", "was working", "has worked", "works"], "b"),
    qe("question-order", "Which reported question is correct?", "Яке непряме запитання правильне?", ["He asked me where did I live.", "He asked me where I lived.", "He asked me where do I live?", "He asked me where lived I."], "b"),
    qe("yes-no", "Which word introduces a reported yes/no question?", "Яким словом вводиться непряме загальне запитання?", ["that", "if / whether", "what", "to"], "b"),
    qe("command", "'Don't shout!' → She told us ___.", "'Don't shout!' → She told us ___.", ["don't shout", "not shout", "not to shout", "to not shouting"], "c"),
    qe("suggest", "Which is correct?", "Що правильно?", ["He suggested to go.", "He suggested going.", "He suggested us to go.", "He suggested go."], "b"),
  ]),
  P.practice("progress-test-5", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "The woman ___ lives upstairs is a nurse.", options: ["which", "who", "whose"], answer: 1 },
          { prompt: "That's the shop ___ I bought my bike.", options: ["which", "where", "when"], answer: 1 },
          { prompt: "My uncle, ___ is a chef, cooked for us.", options: ["that", "who", "which"], answer: 1 },
          { prompt: "Is that the boy ___ bike was stolen?", options: ["who's", "whose", "who"], answer: 1 },
          { prompt: "She said she ___ the film the week before.", options: ["saw", "has seen", "had seen"], answer: 2 },
          { prompt: "He asked me ___.", options: ["what was my name", "what my name was", "what is my name"], answer: 1 },
          { prompt: "They asked us ___ we wanted tea.", options: ["that", "whether", "what"], answer: 1 },
          { prompt: "The doctor ___ me to stay in bed.", options: ["said", "suggested", "advised"], answer: 2 },
          { prompt: "Mike apologised ___ late.", options: ["to be", "for being", "being"], answer: 1 },
          { prompt: "It took her months to get ___ the illness.", options: ["over", "by", "on"], answer: 0 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'I'll phone you later,' he said.", keyword: "would", before: "He said", after: "me later.", answers: ["he would phone", "that he would phone"] },
          { source: "'Can you help me?' she asked me.", keyword: "whether", before: "She asked me", after: "her.", answers: ["whether I could help"] },
          { source: "I met a woman. Her son is a famous actor.", keyword: "whose", before: "I met a woman", after: "a famous actor.", answers: ["whose son is"] },
          { source: "'Don't open the door,' Dad said to me.", keyword: "told", before: "Dad", after: "the door.", answers: ["told me not to open"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "'I'm busy today.' → He said he [[was::be]] busy that day.",
          "'Have you finished?' → She asked if I [[had finished::finish]].",
          "The girl [[who|that]] won the race is my cousin.",
          "'Let's have a picnic.' → She suggested [[having::have]] a picnic.",
          "The hotel [[where]] we stayed was right on the beach.",
        ].join("\n"),
      },
    ],
  }),
]);
