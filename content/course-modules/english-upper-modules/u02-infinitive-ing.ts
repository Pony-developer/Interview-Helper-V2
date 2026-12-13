import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("infinitive-ing", englishUpperPlan);

export const infinitiveIngUpperModule = P.module([
  P.lecture("verb-patterns-upper"),
  P.practice("verb-patterns-practice", {
    sections: [
      {
        kind: "sort",
        instructions: "Which pattern follows each verb?",
        groups: [
          { id: "to", label: "+ to-infinitive" },
          { id: "ing", label: "+ -ing" },
          { id: "obj-to", label: "+ object + to-infinitive" },
          { id: "obj-bare", label: "+ object + bare infinitive" },
        ],
        items: [
          { text: "afford", group: "to" },
          { text: "deny", group: "ing" },
          { text: "persuade", group: "obj-to" },
          { text: "let", group: "obj-bare" },
          { text: "pretend", group: "to" },
          { text: "risk", group: "ing" },
          { text: "encourage", group: "obj-to" },
          { text: "make", group: "obj-bare" },
          { text: "threaten", group: "to" },
          { text: "postpone", group: "ing" },
          { text: "warn", group: "obj-to" },
          { text: "can't help", group: "ing" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form of the infinitive or -ing. Some need a perfect, continuous or passive form.",
        layout: "lines",
        text: [
          "She claims [[to have met::meet]] the Queen when she was a child.",
          "He seems [[to be working::work]] very hard these days.",
          "I hate [[being told::tell]] what to do.",
          "The windows need [[cleaning|to be cleaned::clean]].",
          "He admitted [[taking|having taken::take]] the money.",
          "You'd better [[not tell::not/tell]] anyone about this.",
          "We were made [[to wait::wait]] outside for an hour.",
          "It's no use [[complaining::complain]] – nobody will listen.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("meaning-changes-upper"),
  P.practice("meaning-changes-practice", {
    sections: [
      {
        kind: "match",
        instructions: "Match each sentence with its meaning.",
        pairs: [
          { left: "I mean to finish it tonight.", right: "I intend to finish it." },
          { left: "Taking the job means moving abroad.", right: "Moving abroad is a consequence." },
          { left: "After the break, he went on talking.", right: "He continued the same activity." },
          { left: "After the history, he went on to talk about art.", right: "He moved to a new topic." },
          { left: "I saw her cross the road.", right: "I saw the whole action." },
          { left: "I saw her crossing the road.", right: "I saw part of the action, in progress." },
          { left: "I like to see the dentist twice a year.", right: "I think it's a good idea, though I don't enjoy it." },
          { left: "I like swimming.", right: "I enjoy it." },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "I'll never forget [[to see/*seeing]] the Northern Lights for the first time.",
          "Did you remember [[*to lock/locking]] the door when you left?",
          "We regret [[*to announce/announcing]] that the 9.15 train has been cancelled.",
          "If the printer doesn't work, try [[*turning/to turn]] it off and on again.",
          "I tried [[*to lift/lifting]] the box, but it was too heavy.",
          "She stopped [[*to buy/buying]] some flowers on the way to the hospital.",
          "I heard someone [[*call/calling]] my name once, then silence.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("too-enough-participles-upper"),
  P.practice("too-enough-participles-practice", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "The box is so heavy that I can't carry it.", keyword: "too", before: "The box is", after: "carry.", answers: ["too heavy for me to"] },
          { source: "He's too short to reach the top shelf.", keyword: "enough", before: "He isn't", after: "the top shelf.", answers: ["tall enough to reach"] },
          { source: "There were so many people that we couldn't get in.", keyword: "too", before: "There were", after: "us to get in.", answers: ["too many people for"] },
          { source: "The water wasn't warm enough for swimming.", keyword: "cold", before: "The water was", after: "swim in.", answers: ["too cold to"] },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences with a participle clause.",
        items: [
          { source: "After she had finished the report, she went home.", lead: "___, she went home.", answers: ["Having finished the report", "After finishing the report"] },
          { source: "Because he felt tired, he went to bed early.", lead: "___, he went to bed early.", answers: ["Feeling tired"] },
          { source: "The book was written in 1850, and it is still popular.", lead: "___, the book is still popular.", answers: ["Written in 1850"] },
          { source: "As I didn't know anyone, I left early.", lead: "___, I left early.", answers: ["Not knowing anyone"] },
          { source: "People who live near the airport complain about the noise.", lead: "People ___ complain about the noise.", answers: ["living near the airport"] },
        ],
      },
    ],
  }),
  P.lecture("u02-words"),
  P.practice("u02-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "She objected [[to]] being searched at the airport.",
          "They succeeded [[in]] finding a solution.",
          "He's been accused [[of]] stealing company secrets.",
          "I'm looking forward [[to]] hearing from you.",
          "We congratulated her [[on]] winning the award.",
          "The rain prevented us [[from]] going out.",
          "She apologised [[for]] keeping us waiting.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "He insisted [[*on/to]] paying the whole bill.",
          "I'm not used [[*to/with]] getting up so early.",
          "She's thinking [[*of/to]] changing jobs.",
          "They warned us [[*against/from]] swimming there.",
          "We're interested [[*in/for]] hearing your ideas.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u02-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "hold back", right: "control (tears, laughter); keep secret" },
          { left: "hold on", right: "wait (especially on the phone)" },
          { left: "hold out", right: "last; resist" },
          { left: "hold up", right: "delay; rob (with a weapon)" },
          { left: "hold down", right: "keep (a job); keep under control" },
        ],
        extra: ["agree with somebody"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "She couldn't hold [[back]] her tears at the funeral.",
          "Hold [[on]], please. I'll put you through.",
          "We had enough water to hold [[out]] for three days.",
          "Sorry I'm late – I was held [[up]] in traffic.",
          "He's never been able to hold [[down]] a job for long.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u02-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "Thank you for your [[assistance::ASSIST]] with the project.",
          "The instructions were completely [[incomprehensible::COMPREHEND]].",
          "She has a real talent for [[persuading|persuasion::PERSUADE]] people.",
          "Smoking is [[strictly::STRICT]] forbidden in the building.",
          "His [[refusal::REFUSE]] to help surprised everyone.",
          "It was a [[memorable::MEMORY]] evening.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u02-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "I suggest to take a taxi.", answers: ["I suggest taking a taxi.", "I suggest that we take a taxi.", "I suggest we take a taxi."] },
          { sentence: "She let me to use her laptop.", answers: ["She let me use her laptop."] },
          { sentence: "I look forward to see you.", answers: ["I look forward to seeing you."] },
          { sentence: "He avoided answering the question." },
          { sentence: "It's too hot for drinking it.", answers: ["It's too hot to drink.", "It is too hot to drink."] },
          { sentence: "He isn't enough old to vote.", answers: ["He isn't old enough to vote.", "He is not old enough to vote."] },
          { sentence: "I was interesting in the lecture.", answers: ["I was interested in the lecture."] },
        ],
      },
    ],
  }),
  P.practice("u02-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'I didn't break the vase,' said Tom.", keyword: "denied", before: "Tom", after: "the vase.", answers: ["denied breaking", "denied having broken"] },
          { source: "My parents didn't allow me to go to the party.", keyword: "let", before: "My parents", after: "to the party.", answers: ["didn't let me go", "did not let me go", "wouldn't let me go"] },
          { source: "There's no point in waiting any longer.", keyword: "worth", before: "It", after: "any longer.", answers: ["isn't worth waiting", "is not worth waiting"] },
          { source: "I'd prefer you not to smoke here.", keyword: "rather", before: "I'd", after: "smoke here.", answers: ["rather you didn't", "rather you did not"] },
          { source: "It seems that she has left already.", keyword: "seems", before: "She", after: "already.", answers: ["seems to have left"] },
        ],
      },
    ],
  }),
  P.practice("u02-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "A friend asks about your free time and plans. Answer as B, using the cues and the right verb patterns.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "What do you do to relax?" },
          { role: 1, cue: "(enjoy / cook for friends)", answers: ["I enjoy cooking for friends"] },
          { role: 0, text: "Anything you'd like to try?" },
          { role: 1, cue: "(would love / learn to sail)", answers: ["I'd love to learn to sail", "I would love to learn to sail", "I'd love to learn sailing"] },
          { role: 0, text: "What's stopping you?" },
          { role: 1, cue: "(can't afford / take lessons at the moment)", answers: ["I can't afford to take lessons at the moment", "I cannot afford to take lessons at the moment"] },
          { role: 0, text: "Have you thought about a cheaper club?" },
          { role: 1, cue: "(consider / join one, but keep / put it off)", answers: ["I've considered joining one, but I keep putting it off", "I have considered joining one, but I keep putting it off", "I considered joining one, but I keep putting it off"] },
        ],
      },
    ],
  }),
  P.practice("u02-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "A friend is starting their first job. Write an email of advice.",
        brief: "Give advice on what to do and avoid in the first weeks. Use a range of verb patterns and at least one participle clause.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "to-inf", label: "verb + to-infinitive (try to, remember to, manage to…)", pattern: "\\b(try|remember|forget|manage|decide|need|want|hope|plan|expect|offer|promise|refuse|learn)\\s+to\\s+\\w+" },
          { id: "ing", label: "verb + -ing (avoid, keep, consider, suggest, risk…)", pattern: "\\b(avoid|keep|consider|suggest|risk|recommend|mind|enjoy|imagine|worth)\\s+\\w+ing\\b" },
          { id: "obj-inf", label: "verb + object + infinitive (let, make, help, encourage…)", pattern: "\\b(let|make|help|encourage|allow|persuade|ask|tell|advise|expect)\\s+(you|them|him|her|us|people|others|your)\\s+(to\\s+)?\\w+" },
          { id: "participle", label: "a participle clause (Having…, Feeling…, Not knowing…)", pattern: "(^|[.!?]\\s+)(Having|Being|Not\\s+\\w+ing|\\w+ing)\\b[^.]{3,60},", min: 1 },
        ],
        model: "Hi Lucy,\n\nCongratulations on the new job! Here's some advice for your first weeks.\n\nFirst, try to learn everyone's names – it makes a big difference. Don't be afraid to ask questions; most people enjoy helping new colleagues, and nobody expects you to know everything. Avoid promising more than you can deliver, though. It's worth writing a short list of tasks every morning so that nothing gets forgotten.\n\nHaving worked in a big office myself, I'd also recommend taking proper breaks. Let your manager know if you feel overloaded – good managers encourage you to speak up. And remember to keep your evenings free for the first month: you'll be more tired than you expect!\n\nFeeling nervous is normal. You'll be great.\n\nLove,\nAnna",
      },
    ],
  }),
  P.quiz("u02-quiz", [
    qe("deny", "Which is correct?", "Що правильно?", ["He denied to steal it.", "He denied stealing it.", "He denied steal it.", "He denied that to steal it."], "b"),
    qe("perfect-inf", "'She seems to have left.' This means…", "'She seems to have left.' Це означає…", ["She is leaving now.", "It looks as if she left earlier.", "She wants to leave.", "She will leave."], "b"),
    qe("see-do", "'I saw him crossing the road.' What did I see?", "'I saw him crossing the road.' Що я бачив?", ["The whole action from start to finish", "Part of the action, in progress", "Nothing", "Only the end"], "b"),
    qe("regret", "Which is a formal way to give bad news?", "Як офіційно повідомити погану новину?", ["We regret informing you…", "We regret to inform you…", "We regret inform you…", "We regret to informing you…"], "b"),
    qe("passive-make", "Which is correct?", "Що правильно?", ["We were made wait.", "We were made to wait.", "We were made waiting.", "We made to wait."], "b"),
  ]),
  P.practice("progress-test-1", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "I ___ this book for weeks and I still haven't finished it.", options: ["read", "have read", "have been reading"], answer: 2 },
          { prompt: "She ___ in Rome when she was a student.", options: ["has lived", "used to live", "would live"], answer: 1 },
          { prompt: "By the time the police arrived, the thieves ___.", options: ["escaped", "had escaped", "have escaped"], answer: 1 },
          { prompt: "This time tomorrow I ___ on a beach in Crete.", options: ["will lie", "will be lying", "will have lain"], answer: 1 },
          { prompt: "Don't worry – I ___ it for you.", options: ["'ll do", "'m doing", "do"], answer: 0 },
          { prompt: "He's considering ___ his house.", options: ["to sell", "selling", "sell"], answer: 1 },
          { prompt: "Would you mind ___ the window?", options: ["to open", "opening", "open"], answer: 1 },
          { prompt: "I'll never forget ___ the president.", options: ["meeting", "to meet", "meet"], answer: 0 },
          { prompt: "The car needs ___.", options: ["to service", "servicing", "service"], answer: 1 },
          { prompt: "Please hold ___ – the manager will be with you in a moment.", options: ["up", "on", "back"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I haven't eaten sushi before.", keyword: "first", before: "This is", after: "eaten sushi.", answers: ["the first time I've", "the first time I have"] },
          { source: "We started waiting at two and we're still waiting.", keyword: "been", before: "We", after: "two.", answers: ["have been waiting since", "'ve been waiting since"] },
          { source: "The coffee is so hot that I can't drink it.", keyword: "too", before: "The coffee is", after: "drink.", answers: ["too hot for me to", "too hot to"] },
          { source: "'Let's go out for dinner,' said Paul.", keyword: "suggested", before: "Paul", after: "out for dinner.", answers: ["suggested going", "suggested that we go", "suggested we go"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "When I [[got::get]] home, I found that someone [[had broken::break]] into the house.",
          "She [[has worked|has been working|'s worked|'s been working::work]] here since 2018.",
          "I'm looking forward to [[meeting::meet]] you.",
          "He pretended [[not to see|not to have seen::not/see]] me.",
          "I'll phone you as soon as I [[arrive|get there::arrive]].",
        ].join("\n"),
      },
    ],
  }),
]);
