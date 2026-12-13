import { planned, qe } from "./shared";

const P = planned("conditionals");
const R = planned("revision-2");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const conditionalsModule = P.module([
  P.lecture("conditionals-0-3"),
  P.practice("conditionals-practice", {
    sections: [
      {
        kind: "match",
        instructions: "Match the halves of the conditional sentences.",
        pairs: [
          { left: "If you heat ice,", right: "it melts." },
          { left: "If it rains tomorrow,", right: "we'll stay at home." },
          { left: "If I won the lottery,", right: "I would buy a boat." },
          { left: "If she had studied harder,", right: "she would have passed." },
          { left: "Unless you hurry,", right: "you'll miss the bus." },
          { left: "If I had taken the job,", right: "I would be rich now." },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "If you [[press::press]] this button, the machine starts.",
          "If I see Tom, I [[will tell|'ll tell::tell]] him the news.",
          "If I [[had|did have::have]] more time, I'd learn Italian.",
          "If I [[were|was::be]] you, I wouldn't trust him.",
          "We [[would have caught|'d have caught::catch]] the train if we had left earlier.",
          "If he [[hadn't eaten|had not eaten::not/eat]] so much, he wouldn't have felt ill.",
          "You can borrow my car as long as you [[drive::drive]] carefully.",
          "I won't go unless you [[come::come]] with me.",
        ].join("\n"),
      },
      {
        kind: "prompts",
        instructions: "What would you do? Write second conditional sentences.",
        example: "find a wallet in the street / take it to the police → If I found a wallet in the street, I would take it to the police.",
        items: [
          { prompt: "have a free year / travel around the world", answers: ["If I had a free year, I would travel around the world", "If I had a free year, I'd travel around the world"] },
          { prompt: "be the president / build more parks", answers: ["If I were the president, I would build more parks", "If I was the president, I would build more parks", "If I were the president, I'd build more parks", "If I was the president, I'd build more parks"] },
          { prompt: "can speak five languages / work as an interpreter", answers: ["If I could speak five languages, I would work as an interpreter", "If I could speak five languages, I'd work as an interpreter"] },
          { prompt: "not have a phone / feel lost", answers: ["If I didn't have a phone, I would feel lost", "If I didn't have a phone, I'd feel lost", "If I did not have a phone, I would feel lost"] },
        ],
      },
    ],
  }),
  P.practice("conditionals-rewrite", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Write conditional sentences about these facts.",
        items: [
          { source: "I don't know her number, so I can't call her.", lead: "If I ___, I could call her.", answers: ["knew her number"] },
          { source: "He didn't wear a helmet, so he was badly hurt.", lead: "If he had worn a helmet, ___.", answers: ["he wouldn't have been badly hurt", "he would not have been badly hurt", "he wouldn't have been hurt so badly"] },
          { source: "We missed the bus because we got up late.", lead: "If we hadn't got up late, ___.", answers: ["we wouldn't have missed the bus", "we would not have missed the bus"] },
          { source: "She didn't go to university, so she doesn't have a degree now.", lead: "If she had gone to university, ___.", answers: ["she would have a degree now", "she'd have a degree now"] },
          { source: "You must apologise, or she won't forgive you.", lead: "Unless you ___, she won't forgive you.", answers: ["apologise", "apologize"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I can't go out because I've got too much work.", keyword: "would", before: "If I didn't have so much work, I", after: "out.", answers: ["would go", "would be able to go"] },
          { source: "Don't come in unless I call you.", keyword: "if", before: "Only come in", after: "you.", answers: ["if I call"] },
          { source: "Leave now or you'll be late.", keyword: "don't", before: "If you", after: ", you'll be late.", answers: ["don't leave now"] },
          { source: "You can borrow it, but you must return it on Friday.", keyword: "long", before: "You can borrow it", after: "return it on Friday.", answers: ["as long as you"] },
        ],
      },
    ],
  }),
  P.lecture("wishes"),
  P.practice("wishes-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "These people aren't happy. Write what they wish, starting with 'I wish'.",
        example: "I'm short. → I wish I were/was taller.",
        items: [
          { prompt: "I don't have a car.", answers: ["I wish I had a car"] },
          { prompt: "I can't swim.", answers: ["I wish I could swim"] },
          { prompt: "I didn't study for the test.", answers: ["I wish I had studied for the test", "I wish I'd studied for the test"] },
          { prompt: "My neighbour keeps playing loud music. (annoyed)", answers: ["I wish my neighbour would stop playing loud music", "I wish my neighbour wouldn't play loud music", "I wish my neighbour would not play loud music"] },
          { prompt: "I live far from the sea.", answers: ["I wish I lived near the sea", "I wish I lived closer to the sea", "I wish I didn't live far from the sea"] },
          { prompt: "I said something rude to my friend.", answers: ["I wish I hadn't said something rude to my friend", "I wish I hadn't said anything rude to my friend", "I wish I had not said something rude to my friend"] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "I wish I [[*knew/know]] the answer.",
          "If only I [[didn't eat/*hadn't eaten]] all that cake last night!",
          "I wish you [[*would stop/stopped]] interrupting me!",
          "She wishes she [[*were/is]] taller.",
          "I wish I [[*could/can]] come to your party, but I'm away.",
          "If only it [[*would stop/stops]] raining!",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("would-rather-had-better"),
  P.practice("unreal-past-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "It's late. It's time we [[went|left::go]] home.",
          "I'd rather you [[didn't smoke|did not smoke::not/smoke]] in here.",
          "I'd rather [[stay::stay]] at home tonight.",
          "You'd better [[take::take]] an umbrella.",
          "Suppose you [[lost::lose]] your passport. What would you do?",
          "He talks as if he [[were|was::be]] the boss.",
          "I'd rather you [[had told|'d told::tell]] me the truth yesterday.",
        ].join("\n"),
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "It's time you go to bed.", answers: ["It's time you went to bed.", "It is time you went to bed."] },
          { sentence: "I'd rather to walk.", answers: ["I'd rather walk.", "I would rather walk."] },
          { sentence: "You had better to see a doctor.", answers: ["You had better see a doctor.", "You'd better see a doctor."] },
          { sentence: "I'd rather you didn't tell anyone." },
          { sentence: "If I would have money, I would buy it.", answers: ["If I had money, I would buy it.", "If I had money, I'd buy it."] },
        ],
      },
    ],
  }),
  P.lecture("u08-words"),
  P.practice("u08-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "[[In]] case of fire, use the stairs.",
          "You can stay, [[on]] condition that you help with the cleaning.",
          "We must win [[at]] all costs.",
          "[[In]] my opinion, the film was too long.",
          "The house is [[on]] fire!",
          "I met her [[by]] chance.",
          "The workers are [[on]] strike.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "Are you here [[*on/in]] business or [[*on/in]] holiday?",
          "I'm sorry, I broke it [[by/*on]] purpose.",
          "[[*At/In]] first I didn't like her, but now we're friends.",
          "The plane took off [[*on/in]] time.",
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
          { left: "fall behind", right: "fail to keep up" },
          { left: "fall out (with)", right: "stop being friends after an argument" },
          { left: "fall through", right: "fail to happen (plans)" },
          { left: "fall for", right: "fall in love with; be tricked by" },
          { left: "fall apart", right: "break into pieces" },
        ],
        extra: ["fall asleep"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "I was ill for a week, so I fell [[behind]] with my work.",
          "She fell [[out]] with her sister over money.",
          "Our holiday plans fell [[through]] when the airline went bankrupt.",
          "He fell [[for]] her the moment they met.",
          "My old shoes are falling [[apart]].",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u08-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I regret not buying that house.", keyword: "wish", before: "I", after: "that house.", answers: ["wish I had bought", "wish I'd bought"] },
          { source: "You should go to bed now.", keyword: "time", before: "It's", after: "to bed.", answers: ["time you went"] },
          { source: "I'd prefer you not to tell him.", keyword: "rather", before: "I'd", after: "him.", answers: ["rather you didn't tell", "rather you did not tell"] },
          { source: "My advice is to see a doctor.", keyword: "better", before: "You", after: "a doctor.", answers: ["had better see", "'d better see"] },
          { source: "I didn't know you were here, so I didn't come over.", keyword: "known", before: "If I", after: "here, I would have come over.", answers: ["had known you were", "'d known you were"] },
        ],
      },
    ],
  }),
  P.practice("u08-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Talk about an imaginary situation. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "What would you do if you won a million pounds?" },
          { role: 1, cue: "(buy / a house by the sea)", answers: ["I would buy a house by the sea", "I'd buy a house by the sea", "If I won a million pounds, I'd buy a house by the sea"] },
          { role: 0, text: "Would you stop working?" },
          { role: 1, cue: "(no / get bored / if / not work)", answers: ["No, I'd get bored if I didn't work", "No, I would get bored if I didn't work", "No, I would get bored if I did not work"] },
          { role: 0, text: "Is there anything you regret?" },
          { role: 1, cue: "(wish / learn the piano as a child)", answers: ["I wish I had learnt the piano as a child", "I wish I'd learnt the piano as a child", "I wish I had learned the piano as a child", "I wish I'd learned the piano as a child"] },
        ],
      },
    ],
  }),
  P.practice("u08-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a letter to a friend about a decision you regret, and what would be different now.",
        brief: "Explain what happened, say what you wish you had done, and imagine how things would be different. Use the second and third conditionals and wish.\n\nWrite 100–160 words.",
        minWords: 100,
        maxWords: 160,
        checks: [
          { id: "wish", label: "a wish or regret: I wish / If only + past or past perfect", pattern: "\\b(wish|if only)\\s+(I|we|you|he|she|they)\\b" },
          { id: "third", label: "the third conditional: would have + past participle", pattern: "\\b(would|wouldn't|could|might)\\s+have\\s+\\w+" },
          { id: "second", label: "the second conditional: if + past, would + infinitive", pattern: "\\bif\\s+\\w+\\s+\\w+.{0,60}\\b(would|'d|could)\\s+(?!have\\b)\\w+" },
        ],
        model: "Dear Paula,\n\nDo you remember when I was offered a job in Barcelona three years ago? I turned it down because I was afraid of leaving my family. Now I really wish I had accepted it.\n\nIf I had gone, I would have learnt Spanish properly, and I would have met lots of new people. I might even have stayed there for good! If I lived in Barcelona now, I would go to the beach every weekend and I wouldn't spend so many hours in traffic.\n\nOf course, if I had left, I wouldn't have met Tom, so maybe it was the right decision after all. Still, I wish I were braver sometimes. Next time I get a chance like that, I'll take it.\n\nWrite soon,\nNina",
      },
    ],
  }),
  P.quiz("u08-quiz", [
    qe("first", "Which is a first conditional?", "Яке речення — перший тип умовних?", ["If it rains, we'll stay in.", "If it rained, we'd stay in.", "If it had rained, we'd have stayed in.", "If it rains, we stay in."], "a"),
    qe("second-meaning", "'If I had a car, I'd drive.' Do I have a car?", "'If I had a car, I'd drive.' Чи маю я машину?", ["Yes", "No", "I had one in the past", "I'm buying one"], "b"),
    qe("third", "Which is correct?", "Що правильно?", ["If I knew, I would have told you.", "If I had known, I would have told you.", "If I would know, I told you.", "If I had known, I will tell you."], "b"),
    qe("unless", "'Unless you study, you'll fail' means…", "'Unless you study, you'll fail' означає…", ["If you study, you'll fail.", "If you don't study, you'll fail.", "You'll fail anyway.", "You studied and failed."], "b"),
    qe("wish-regret", "Which expresses a regret about the past?", "Що виражає жаль про минуле?", ["I wish I knew.", "I wish I had known.", "I wish I would know.", "I wish I know."], "b"),
    qe("its-time", "Which is correct?", "Що правильно?", ["It's time we leave.", "It's time we left.", "It's time we will leave.", "It's time we have left."], "b"),
  ]),
  P.practice("progress-test-4", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "I'll call you as soon as I ___ the tickets.", options: ["will get", "get", "got"], answer: 1 },
          { prompt: "It was ___ cold weather that the lake froze.", options: ["so", "such", "such a"], answer: 1 },
          { prompt: "___ the traffic, we arrived on time.", options: ["Although", "Despite", "Even though"], answer: 1 },
          { prompt: "Take some money ___ you need a taxi.", options: ["in case", "so that", "unless"], answer: 0 },
          { prompt: "If I ___ you, I'd tell her the truth.", options: ["am", "were", "would be"], answer: 1 },
          { prompt: "If they had asked me, I ___ them.", options: ["would help", "will help", "would have helped"], answer: 2 },
          { prompt: "I wish my brother ___ borrowing my clothes!", options: ["would stop", "stopped", "stops"], answer: 0 },
          { prompt: "You'd better ___ now.", options: ["to go", "go", "going"], answer: 1 },
          { prompt: "Our trip fell ___ because of the strike.", options: ["through", "apart", "behind"], answer: 0 },
          { prompt: "He looks ___ he hasn't slept for days.", options: ["like if", "as if", "so that"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I'm sorry I didn't listen to you.", keyword: "wish", before: "I", after: "to you.", answers: ["wish I had listened", "wish I'd listened"] },
          { source: "Although it was expensive, she bought the dress.", keyword: "spite", before: "In", after: "expensive, she bought the dress.", answers: ["spite of it being", "spite of its being"] },
          { source: "We can go to the beach if it doesn't rain.", keyword: "unless", before: "We can go to the beach", after: ".", answers: ["unless it rains"] },
          { source: "The film was so funny that we laughed all the way through.", keyword: "such", before: "It was", after: "that we laughed all the way through.", answers: ["such a funny film"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "If you [[mix::mix]] blue and yellow, you get green.",
          "We'll start dinner when Dad [[gets|comes::get]] home.",
          "If I [[had seen|'d seen::see]] the sign, I wouldn't have parked there.",
          "I'd rather you [[came|come::come]] tomorrow, not today.",
          "If only I [[could::can]] remember her name!",
        ].join("\n"),
      },
    ],
  }),
]);

export const revision2Module = R.module([
  R.practice("revision-2-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "text",
        text: "When I [[was::be]] a child, I [[used to dream|dreamed|dreamt::dream]] of becoming a pilot. Unfortunately, pilots [[must have|need::must/have]] perfect eyesight, and mine has never been good. If my eyes [[had been::be]] better, I [[would have applied|'d have applied::apply]] to flying school. Instead, I became an engineer. These days, new planes [[are designed::design]] by teams like mine, and I [[am working|'m working::work]] on a quieter engine at the moment. By next year, it [[will have been tested|'ll have been tested::test]] in real flights. I wish I [[could::can]] fly it myself!",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "You ___ have told me earlier! Now it's too late.", options: ["must", "should", "can"], answer: 1 },
          { prompt: "The castle ___ in the 12th century.", options: ["built", "was built", "has built"], answer: 1 },
          { prompt: "If I ___ more money, I'd travel more.", options: ["have", "had", "would have"], answer: 1 },
          { prompt: "She can't ___ the letter. She was away all week.", options: ["write", "have written", "had written"], answer: 1 },
          { prompt: "We waited until the rain ___.", options: ["stopped", "will stop", "would stop"], answer: 0 },
          { prompt: "It's high time you ___ a job.", options: ["find", "found", "will find"], answer: 1 },
        ],
      },
    ],
  }),
  R.practice("revision-2-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "I came [[across]] an old diary in the attic.",
          "We need to cut [[down]] on sugar.",
          "She's very proud [[of]] her children.",
          "This painting was done [[by]] a famous artist.",
          "Their plans fell [[through]] at the last minute.",
          "I'm fed up [[with]] waiting.",
          "Do [[up]] your seat belt, please.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "come up with", right: "think of an idea" },
          { left: "cut off", right: "disconnect" },
          { left: "do without", right: "manage without" },
          { left: "fall out with", right: "argue and stop being friends" },
          { left: "come down with", right: "become ill" },
          { left: "fall behind", right: "fail to keep up" },
        ],
      },
    ],
  }),
  R.practice("revision-2-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It isn't necessary to take your passport.", keyword: "need", before: "You", after: "take your passport.", answers: ["don't need to", "do not need to"] },
          { source: "They will deliver the parcel tomorrow.", keyword: "be", before: "The parcel", after: "tomorrow.", answers: ["will be delivered"] },
          { source: "We didn't go out because it was raining.", keyword: "if", before: "We would have gone out", after: "raining.", answers: ["if it hadn't been", "if it had not been"] },
          { source: "Although he tried hard, he failed.", keyword: "despite", before: "He failed", after: "hard.", answers: ["despite trying"] },
          { source: "I'm sure she didn't take the money.", keyword: "have", before: "She", after: "the money.", answers: ["can't have taken", "cannot have taken", "couldn't have taken"] },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "If I will see him, I'll tell him.", answers: ["If I see him, I'll tell him.", "If I see him, I will tell him."] },
          { sentence: "The letter was wrote by my aunt.", answers: ["The letter was written by my aunt."] },
          { sentence: "You mustn't to touch it.", answers: ["You mustn't touch it.", "You must not touch it."] },
          { sentence: "I wish I had more free time." },
          { sentence: "It was so a long journey that we were exhausted.", answers: ["It was such a long journey that we were exhausted."] },
        ],
      },
    ],
  }),
  R.quiz("revision-2-quiz", [
    qe("modal", "'I'm sure he isn't at home.' Which fits? 'He ___ be at home.'", "'I'm sure he isn't at home.' Що підходить? 'He ___ be at home.'", ["mustn't", "can't", "needn't", "shouldn't"], "b"),
    qe("passive", "Which is the passive of 'They have sold the house'?", "Яка пасивна форма речення 'They have sold the house'?", ["The house has sold.", "The house has been sold.", "The house was being sold.", "The house is sold by them."], "b"),
    qe("clause", "Which is correct?", "Що правильно?", ["I'll wait until he'll come.", "I'll wait until he comes.", "I wait until he will come.", "I'll wait until he came."], "b"),
    qe("conditional", "'If I ___ earlier, I wouldn't have missed it.'", "'If I ___ earlier, I wouldn't have missed it.'", ["left", "had left", "would leave", "leave"], "b"),
    qe("wish", "'I wish I ___ taller.' (I'm short.)", "'I wish I ___ taller.' (Я невисокий.)", ["am", "were", "will be", "had been"], "b"),
  ]),
]);
