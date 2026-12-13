import { planned, qe } from "./shared";

const P = planned("modal-verbs");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const modalVerbsModule = P.module([
  P.lecture("modals-obligation"),
  P.practice("obligation-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct modal.",
        layout: "lines",
        text: [
          "You [[*mustn't/don't have to]] park here. It's a fire exit.",
          "You [[mustn't/*don't have to]] wear a suit. The party is casual.",
          "I [[must/*had to]] work late yesterday, so I missed the film.",
          "We [[*needn't/mustn't]] hurry. The train doesn't leave for an hour.",
          "Passengers [[*must/needn't]] fasten their seat belts during take-off.",
          "I took an umbrella, but it didn't rain. I [[didn't need to/*needn't have]] taken it.",
          "She [[*didn't need to/needn't have]] buy any food because her mum had cooked. So she didn't.",
          "Will you [[must/*have to]] work at the weekend?",
        ].join("\n"),
      },
      {
        kind: "prompts",
        instructions: "Look at the signs at a swimming pool and write the rules. Use must, mustn't or don't have to.",
        example: "NO RUNNING → You mustn't run.",
        card: {
          title: "City Pool – rules",
          bullets: ["Shower before swimming", "No diving in the shallow end", "Caps optional", "No food or drink by the pool", "Children under 8: an adult must be present"],
        },
        items: [
          { prompt: "Shower before swimming", answers: ["You must shower before swimming", "You must have a shower before swimming", "You have to shower before swimming"] },
          { prompt: "No diving in the shallow end", answers: ["You mustn't dive in the shallow end", "You must not dive in the shallow end"] },
          { prompt: "Caps optional", answers: ["You don't have to wear a cap", "You do not have to wear a cap", "You needn't wear a cap", "You don't need to wear a cap"] },
          { prompt: "No food or drink by the pool", answers: ["You mustn't eat or drink by the pool", "You must not eat or drink by the pool"] },
          { prompt: "Children under 8", answers: ["Children under 8 must be with an adult", "Children under eight must be with an adult", "Children under 8 have to be with an adult"] },
        ],
      },
    ],
  }),
  P.lecture("modals-ability-permission"),
  P.practice("ability-permission-practice", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You're a guest at a friend's house. Ask for permission and make offers, using the cues.",
        roles: ["Host", "You"],
        turns: [
          { role: 0, text: "Come in! Make yourself at home." },
          { role: 1, cue: "(ask politely / use the bathroom)", answers: ["Could I use the bathroom", "May I use the bathroom", "Can I use the bathroom", "Could I use the bathroom, please"] },
          { role: 0, text: "Of course. It's the second door on the left." },
          { role: 1, cue: "(offer / help with dinner)", answers: ["Shall I help with dinner", "Can I help with dinner", "Would you like me to help with dinner", "Shall I help you with dinner"] },
          { role: 0, text: "That's kind. Could you chop the onions?" },
          { role: 1, cue: "(sorry / not able to / cut things – hurt my hand)", answers: ["Sorry, I'm not able to cut things. I've hurt my hand", "Sorry, I can't cut things. I've hurt my hand", "Sorry, I'm not able to cut things, I've hurt my hand", "Sorry, I am not able to cut things. I have hurt my hand"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Fill in can, could, was able to or be able to.",
        layout: "lines",
        text: [
          "When I was five, I [[could]] already read.",
          "The fire spread quickly, but everyone [[was able to]] get out.",
          "I'd love to [[be able to]] play the piano.",
          "[[Can|Could]] you help me with this box, please?",
          "I [[couldn't|could not|wasn't able to]] sleep last night because of the noise.",
          "After months of practice, she [[was able to]] swim across the lake.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("modals-deduction"),
  P.practice("deduction-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "Make deductions about the situations. Use must, might or can't.",
        example: "The lights are off and nobody answers. → They must be out.",
        items: [
          { prompt: "He's wearing a uniform and directing traffic. (sure he's a police officer)", answers: ["He must be a police officer"] },
          { prompt: "She's only 15. (sure she isn't a doctor)", answers: ["She can't be a doctor", "She cannot be a doctor"] },
          { prompt: "The phone is ringing. (perhaps it's Ann)", answers: ["It might be Ann", "It may be Ann", "It could be Ann"] },
          { prompt: "His car isn't here. (sure he has left)", answers: ["He must have left"] },
          { prompt: "She didn't come to the party. (perhaps she forgot)", answers: ["She might have forgotten", "She may have forgotten", "She could have forgotten"] },
          { prompt: "They were in Spain yesterday. (sure they didn't see the London match live)", answers: ["They can't have seen the London match live", "They can't have seen the match live", "They couldn't have seen the London match live"] },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences with a modal of deduction.",
        items: [
          { source: "I'm sure she's at home. The lights are on.", lead: "She ___ at home.", answers: ["must be"] },
          { source: "Perhaps they missed the bus.", lead: "They ___ the bus.", answers: ["might have missed", "may have missed", "could have missed"] },
          { source: "I'm sure he didn't steal it. He was with me all day.", lead: "He ___ it.", answers: ["can't have stolen", "cannot have stolen", "couldn't have stolen"] },
          { source: "I'm certain you were tired after the flight.", lead: "You ___ tired after the flight.", answers: ["must have been"] },
          { source: "It's possible that the shop is closed today.", lead: "The shop ___ closed today.", answers: ["might be", "may be", "could be"] },
        ],
      },
    ],
  }),
  P.lecture("modals-advice"),
  P.practice("advice-practice", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Give your friend advice, and criticise a past mistake. Use the cues.",
        roles: ["Friend", "You"],
        turns: [
          { role: 0, text: "I've had a terrible toothache for three days." },
          { role: 1, cue: "(advice / see a dentist)", answers: ["You should see a dentist", "You ought to see a dentist", "You'd better see a dentist", "You had better see a dentist"] },
          { role: 0, text: "I know. And I failed my driving test again yesterday." },
          { role: 1, cue: "(criticise / take more lessons before the test)", answers: ["You should have taken more lessons before the test", "You ought to have taken more lessons before the test"] },
          { role: 0, text: "Maybe. I'm thinking of driving to the coast without a licence." },
          { role: 1, cue: "(strong warning / not do that)", answers: ["You'd better not do that", "You had better not do that", "You shouldn't do that", "You mustn't do that"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It was a mistake to leave the door open.", keyword: "should", before: "You", after: "the door open.", answers: ["shouldn't have left", "should not have left"] },
          { source: "My advice is to take a taxi.", keyword: "ought", before: "You", after: "a taxi.", answers: ["ought to take"] },
          { source: "It's a good idea for you to leave now.", keyword: "better", before: "You", after: "now.", answers: ["had better leave", "'d better leave"] },
          { source: "Why didn't you tell me you were ill?", keyword: "told", before: "You", after: "you were ill.", answers: ["should have told me", "ought to have told me"] },
        ],
      },
    ],
  }),
  P.practice("modals-review", {
    sections: [
      {
        kind: "match",
        instructions: "Match each sentence to its meaning.",
        pairs: [
          { left: "You mustn't smoke here.", right: "It's forbidden." },
          { left: "You don't have to come.", right: "It isn't necessary." },
          { left: "She must be tired.", right: "I'm sure she is tired." },
          { left: "He can't be serious.", right: "I'm sure he isn't serious." },
          { left: "You should rest.", right: "It's my advice." },
          { left: "You needn't have bought it.", right: "You bought it, but it wasn't necessary." },
          { left: "It might rain.", right: "It's possible." },
        ],
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "'Is that Tom's car?' 'It ___ be. He sold his car last year.'", options: ["mustn't", "can't", "needn't"], answer: 1 },
          { prompt: "___ I open the window? It's hot in here.", options: ["Shall", "Must", "Will"], answer: 0 },
          { prompt: "I'm not sure where Kim is. She ___ be in the library.", options: ["must", "might", "can't"], answer: 1 },
          { prompt: "You ___ have phoned. I was worried!", options: ["should", "must", "can"], answer: 0 },
          { prompt: "Despite the storm, the pilot ___ land safely.", options: ["could", "was able to", "can"], answer: 1 },
          { prompt: "We ___ get up early tomorrow. It's a holiday.", options: ["mustn't", "don't have to", "can't"], answer: 1 },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "She musts work harder.", answers: ["She must work harder."] },
          { sentence: "He may to come later.", answers: ["He may come later."] },
          { sentence: "I must to finish this today.", answers: ["I must finish this today."] },
          { sentence: "You ought to listen to your parents." },
          { sentence: "We must leave early yesterday.", answers: ["We had to leave early yesterday."] },
          { sentence: "Do you can speak French?", answers: ["Can you speak French?"] },
        ],
      },
    ],
  }),
  P.lecture("u05-words"),
  P.practice("u05-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "Dad was angry [[with]] me for breaking the window.",
          "We're very proud [[of]] our daughter.",
          "She's worried [[about]] her exams.",
          "I'm fed up [[with]] this rain!",
          "He's jealous [[of]] his brother's success.",
          "They were delighted [[with]] the result.",
          "I'm sorry [[about|for]] the mess.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "Are you still upset [[*about/of]] what happened?",
          "She's ashamed [[for/*of]] her behaviour.",
          "I'm nervous [[*about/at]] the interview.",
          "We were disappointed [[*with/of]] the hotel.",
          "He's crazy [[*about/for]] football.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u05-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "come across", right: "find or meet by chance" },
          { left: "come up with", right: "think of an idea or a plan" },
          { left: "come round", right: "become conscious again; visit" },
          { left: "come down with", right: "become ill with something" },
          { left: "come out", right: "appear; be published" },
        ],
        extra: ["leave a room quickly"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "I came [[across]] some old photos while I was tidying.",
          "We need to come [[up with]] a better plan.",
          "She fainted, but came [[round]] after a few minutes.",
          "I think I'm coming [[down with]] a cold.",
          "Her new book comes [[out]] next month.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u05-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It isn't necessary for you to bring anything.", keyword: "have", before: "You", after: "bring anything.", answers: ["don't have to", "do not have to"] },
          { source: "Parking is forbidden here.", keyword: "mustn't", before: "You", after: "here.", answers: ["mustn't park"] },
          { source: "I'm sure he forgot about the meeting.", keyword: "must", before: "He", after: "about the meeting.", answers: ["must have forgotten"] },
          { source: "It wasn't necessary to buy bread, but I did.", keyword: "needn't", before: "I", after: "bread.", answers: ["needn't have bought"] },
          { source: "Perhaps they are on holiday.", keyword: "might", before: "They", after: "holiday.", answers: ["might be on"] },
        ],
      },
    ],
  }),
  P.practice("u05-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "A new colleague asks about the rules at work. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "What time do I have to start in the morning?" },
          { role: 1, cue: "(have to / be here by nine)", answers: ["You have to be here by nine", "You must be here by nine"] },
          { role: 0, text: "Do I have to wear a suit?" },
          { role: 1, cue: "(no / not have to / smart casual is fine)", answers: ["No, you don't have to. Smart casual is fine", "No, you don't have to, smart casual is fine", "No, you do not have to. Smart casual is fine"] },
          { role: 0, text: "Can I use my phone at my desk?" },
          { role: 1, cue: "(yes / but / mustn't / take calls in meetings)", answers: ["Yes, but you mustn't take calls in meetings", "Yes, but you must not take calls in meetings"] },
          { role: 0, text: "Any other advice?" },
          { role: 1, cue: "(should / meet the team at lunch)", answers: ["You should meet the team at lunch", "You ought to meet the team at lunch"] },
        ],
      },
    ],
  }),
  P.practice("u05-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a page of rules and advice for visitors to your town or school.",
        brief: "Say what visitors must and mustn't do, what they don't have to do, what they can do, and give some advice with should.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "must", label: "obligation: must / have to", pattern: "\\b(must|have to|has to)\\s+\\w+" },
          { id: "mustnt", label: "prohibition: mustn't / can't", pattern: "\\b(mustn't|must not|can't|cannot)\\s+\\w+" },
          { id: "dont-have", label: "no obligation: don't have to / needn't", pattern: "\\b(don't have to|do not have to|needn't|don't need to)\\b" },
          { id: "should", label: "advice: should / ought to", pattern: "\\b(should|ought to)\\s+\\w+" },
        ],
        model: "Welcome to Greenfield School!\n\nAll visitors must sign in at reception and wear a visitor badge. You mustn't go into classrooms during lessons without a teacher, and you can't park in the staff car park.\n\nYou don't have to bring lunch – the café sells sandwiches and hot meals until two o'clock. You can use the library and the garden, and you can take photos in the main hall.\n\nIf you come in winter, you should bring a warm coat, because the corridors get cold. You ought to visit our science museum too – the students built it themselves!\n\nWe hope you enjoy your visit.",
      },
    ],
  }),
  P.quiz("u05-quiz", [
    qe("mustnt-donthave", "'You ___ pay. It's free.' Which fits?", "'You ___ pay. It's free.' Що підходить?", ["mustn't", "don't have to", "can't", "shouldn't"], "b"),
    qe("past-obligation", "What is the past of 'I must go'?", "Яка минула форма від 'I must go'?", ["I musted go.", "I must went.", "I had to go.", "I must have go."], "c"),
    qe("deduction-past", "'I'm sure he saw us.' Which sentence means the same?", "'I'm sure he saw us.' Яке речення має те саме значення?", ["He must see us.", "He must have seen us.", "He might see us.", "He should have seen us."], "b"),
    qe("needn't-have", "'You needn't have cooked.' Did the person cook?", "'You needn't have cooked.' Чи готувала людина?", ["Yes, but it wasn't necessary", "No", "We don't know", "Yes, and it was necessary"], "a"),
    qe("was-able", "Which sentence about a single past success is correct?", "Яке речення про одноразовий успіх у минулому правильне?", ["The door was locked but I could get in through the window.", "The door was locked but I was able to get in through the window.", "The door was locked but I can get in through the window.", "The door was locked but I must get in through the window."], "b"),
    qe("modal-form", "Which is correct?", "Що правильно?", ["She can to swim.", "She cans swim.", "She can swim.", "She can swimming."], "c"),
  ]),
]);
