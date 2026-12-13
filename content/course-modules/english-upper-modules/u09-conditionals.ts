import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("conditionals-wishes", englishUpperPlan);
const R = planned("revision-3", englishUpperPlan);

export const conditionalsUpperModule = P.module([
  P.lecture("conditionals-upper"),
  P.practice("conditionals-upper-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "If you heat butter, it [[melts::melt]].",
          "Unless we [[leave::leave]] now, we'll miss the train.",
          "If I [[were|was::be]] in your position, I'd talk to a lawyer.",
          "If she [[had taken|'d taken::take]] the job, she would be living in Paris now.",
          "If he weren't so lazy, he [[would have finished|'d have finished::finish]] the project last week.",
          "Supposing you [[won::win]] the lottery, what would you do?",
          "You can borrow my car provided you [[drive::drive]] carefully.",
          "But for your help, I [[would have failed|'d have failed::fail]].",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the halves of the sentences.",
        pairs: [
          { left: "If I hadn't missed the bus,", right: "I wouldn't be so late now." },
          { left: "If I were better organised,", right: "I wouldn't have forgotten your birthday." },
          { left: "Take an umbrella,", right: "otherwise you'll get wet." },
          { left: "Should you have any questions,", right: "please contact reception." },
          { left: "Had they asked me,", right: "I would have helped them." },
          { left: "As long as you're home by ten,", right: "you can go to the party." },
        ],
      },
    ],
  }),
  P.practice("conditionals-upper-rewrite", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "We didn't go out because it was raining.", keyword: "if", before: "We would have gone out", after: "raining.", answers: ["if it hadn't been", "if it had not been"] },
          { source: "I don't have a car, so I can't drive you.", keyword: "had", before: "If I", after: "drive you.", answers: ["had a car, I could", "had a car I could"] },
          { source: "You won't pass unless you study harder.", keyword: "if", before: "You won't pass", after: "harder.", answers: ["if you don't study", "if you do not study"] },
          { source: "If you need help, call me.", keyword: "should", before: "", after: "help, call me.", answers: ["Should you need"] },
          { source: "Without his advice, I would have made a terrible mistake.", keyword: "for", before: "But", after: "I would have made a terrible mistake.", answers: ["for his advice,", "for his advice"] },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Write conditional sentences about these situations.",
        items: [
          { source: "She didn't study medicine, so she isn't a doctor now.", lead: "If she had studied medicine, ___.", answers: ["she would be a doctor now", "she'd be a doctor now"] },
          { source: "He isn't careful, so he broke the vase.", lead: "If he were careful, ___.", answers: ["he wouldn't have broken the vase", "he would not have broken the vase"] },
          { source: "I didn't know you were ill, so I didn't visit you.", lead: "Had I known you were ill, ___.", answers: ["I would have visited you", "I'd have visited you"] },
          { source: "Leave now or you'll be late.", lead: "If you ___, you'll be late.", answers: ["don't leave now", "do not leave now"] },
        ],
      },
    ],
  }),
  P.lecture("wishes-unreal-upper"),
  P.practice("wishes-unreal-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "Turn the complaints into wishes or regrets.",
        example: "I can't speak Italian. → I wish I could speak Italian.",
        items: [
          { prompt: "I live so far from my family.", answers: ["I wish I didn't live so far from my family", "I wish I lived closer to my family", "If only I didn't live so far from my family"] },
          { prompt: "I sold my old guitar. Now I regret it.", answers: ["I wish I hadn't sold my old guitar", "I wish I had not sold my old guitar", "If only I hadn't sold my old guitar"] },
          { prompt: "My neighbours keep playing loud music. (annoyed)", answers: ["I wish my neighbours would stop playing loud music", "I wish my neighbours wouldn't play loud music", "If only my neighbours would stop playing loud music"] },
          { prompt: "It's raining, and we wanted a picnic.", answers: ["I wish it wasn't raining", "I wish it weren't raining", "I wish it would stop raining", "If only it wasn't raining"] },
          { prompt: "I didn't go to the concert, and it was amazing.", answers: ["I wish I had gone to the concert", "I wish I'd gone to the concert", "If only I had gone to the concert"] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "It's high time you [[*found/find]] a job.",
          "I'd rather you [[*didn't/don't]] tell anyone.",
          "I'd rather [[*stay/to stay]] at home tonight.",
          "You'd better [[*not be/not to be]] late again.",
          "He talks as if he [[*were/is]] the boss, but he isn't.",
          "Suppose you [[*lost/lose]] your job – what would you do?",
          "I'd rather you [[*had told/told]] me yesterday.",
          "If only I [[*could/can]] remember her name!",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("u09-words"),
  P.practice("u09-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in in, on or at.",
        layout: "lines",
        reuse: true,
        text: [
          "[[In]] case of emergency, break the glass.",
          "You can stay [[on]] condition that you pay rent.",
          "He broke the vase [[on]] purpose!",
          "[[At]] first I hated the city, but now I love it.",
          "She's [[in]] charge of the whole department.",
          "I'm [[on]] holiday next week.",
          "[[At]] least nobody was hurt.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "They arrived just [[*in/on]] time for dinner.",
          "[[*In/At]] my opinion, the plan won't work.",
          "The building is [[*on/in]] fire!",
          "I met her [[*by/on]] chance.",
          "[[*At/In]] the moment, we're very busy.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u09-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "stand by", right: "support; be ready to act" },
          { left: "stand for", right: "represent (letters); tolerate" },
          { left: "stand in for", right: "replace temporarily" },
          { left: "stand out", right: "be easily noticed" },
          { left: "stand up for", right: "defend" },
          { left: "stand down", right: "resign from a position" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "Whatever happens, I'll stand [[by]] you.",
          "What does 'EU' stand [[for]]?",
          "Can you stand [[in for]] me at the meeting tomorrow?",
          "Her red coat made her stand [[out]] in the crowd.",
          "You must learn to stand [[up for]] yourself.",
          "The minister stood [[down]] after the scandal.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u09-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "If you'd been more [[careful::CARE]], this wouldn't have happened.",
          "I wish I had more [[confidence::CONFIDENT]].",
          "There is a [[likelihood::LIKELY]] of storms later today.",
          "Had I known about the [[delay::DELAY]], I would have left later.",
          "She has a real [[fear::FEAR]] of flying.",
          "It's [[unthinkable::THINK]] that he would lie to us.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u09-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "If I would have time, I would help you.", answers: ["If I had time, I would help you.", "If I had time, I'd help you."] },
          { sentence: "If I would have known, I would have come.", answers: ["If I had known, I would have come.", "Had I known, I would have come."] },
          { sentence: "I wish I can fly.", answers: ["I wish I could fly."] },
          { sentence: "Unless you don't hurry, you'll be late.", answers: ["Unless you hurry, you'll be late.", "If you don't hurry, you'll be late."] },
          { sentence: "It's time we went home." },
          { sentence: "I'd rather you don't smoke here.", answers: ["I'd rather you didn't smoke here.", "I would rather you didn't smoke here."] },
          { sentence: "I wish I would be taller.", answers: ["I wish I were taller.", "I wish I was taller."] },
        ],
      },
    ],
  }),
  P.practice("u09-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I regret not buying that flat.", keyword: "wish", before: "I", after: "that flat.", answers: ["wish I had bought", "wish I'd bought"] },
          { source: "You should start revising now.", keyword: "time", before: "It's", after: "revising.", answers: ["time you started", "high time you started", "about time you started"] },
          { source: "I'd prefer you not to tell him.", keyword: "rather", before: "I'd", after: "him.", answers: ["rather you didn't tell", "rather you did not tell"] },
          { source: "If you hadn't helped me, I would have given up.", keyword: "for", before: "But", after: "help, I would have given up.", answers: ["for your"] },
          { source: "Only if you apologise will she forgive you.", keyword: "unless", before: "She won't forgive you", after: ".", answers: ["unless you apologise", "unless you apologize"] },
        ],
      },
    ],
  }),
  P.practice("u09-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Talk about an imaginary situation and a regret. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "If you could live anywhere in the world, where would it be?" },
          { role: 1, cue: "(if / can / live anywhere / choose New Zealand)", answers: ["If I could live anywhere, I'd choose New Zealand", "If I could live anywhere, I would choose New Zealand"] },
          { role: 0, text: "Why haven't you moved there, then?" },
          { role: 1, cue: "(if / have / more money, I / move years ago)", answers: ["If I had more money, I would have moved years ago", "If I had more money, I'd have moved years ago"] },
          { role: 0, text: "Do you regret anything?" },
          { role: 1, cue: "(wish / learn / to save when I was younger)", answers: ["I wish I had learnt to save when I was younger", "I wish I'd learnt to save when I was younger", "I wish I had learned to save when I was younger", "I wish I'd learned to save when I was younger"] },
          { role: 0, text: "Well, it's not too late!" },
          { role: 1, cue: "(it / be / high time / I / start)", answers: ["It's high time I started", "It is high time I started"] },
        ],
      },
    ],
  }),
  P.practice("u09-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a letter to a friend about a decision you regret and how your life would be different.",
        brief: "Explain the decision, say what you wish you had done, and imagine the consequences. Use mixed conditionals, wish and at least one inversion (Had I…).\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "third", label: "a third or mixed conditional (would have, or past perfect + would)", pattern: "\\b(would|wouldn't|could|might)\\s+have\\s+\\w+|\\bif\\s+\\w+\\s+had\\s+\\w+" },
          { id: "wish", label: "wish / if only", pattern: "\\b(wish|if only)\\b" },
          { id: "inversion", label: "conditional inversion (Had I…, Were I…, Should you…)", pattern: "\\b(Had|Were|Should)\\s+(I|we|you|he|she|they)\\s+\\w+" },
        ],
        model: "Dear Tom,\n\nDo you remember when I was offered a place at art school? I turned it down because I thought engineering was safer. I wish I hadn't.\n\nIf I had gone to art school, I would probably be working as an illustrator now instead of sitting in an office all day. Had I followed my heart, I might have had a less comfortable life, but I think I'd be happier.\n\nIf only I had been braver at eighteen! I suppose I was afraid of what my parents would say. If they had been more supportive, I wouldn't have hesitated.\n\nStill, it's high time I stopped complaining. I've signed up for an evening drawing course, and who knows – were I to work hard, I could still change direction.\n\nWrite soon,\nEmma",
      },
    ],
  }),
  P.quiz("u09-quiz", [
    qe("mixed", "'If I had taken the job, I would be rich now.' This is…", "'If I had taken the job, I would be rich now.' Це…", ["a first conditional", "a second conditional", "a mixed conditional", "a zero conditional"], "c"),
    qe("unless", "Which means 'if you don't'?", "Що означає 'if you don't'?", ["provided", "unless", "supposing", "as long as"], "b"),
    qe("wish-would", "Which expresses annoyance about someone's behaviour?", "Що виражає роздратування поведінкою іншої людини?", ["I wish he were here.", "I wish he would stop shouting.", "I wish he had stopped.", "I wish he stops shouting."], "b"),
    qe("rather", "Which is correct?", "Що правильно?", ["I'd rather you don't come.", "I'd rather you didn't come.", "I'd rather you not to come.", "I'd rather you won't come."], "b"),
    qe("but-for", "'But for the rain, we'd have gone out.' This means…", "'But for the rain, we'd have gone out.' Це означає…", ["We went out in the rain.", "We didn't go out because of the rain.", "It didn't rain.", "We went out after the rain."], "b"),
  ]),
]);

export const upperRevision3Module = R.module([
  R.practice("revision-3-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Complete the text with one word or the correct form of the word in brackets.",
        layout: "text",
        text: "Never [[had::have]] I been so nervous as on the day of my interview. The manager asked me why I [[wanted::want]] the job, and I explained that I [[had always been|'d always been::always/be]] interested in design. What impressed her most [[was::be]] my portfolio. If I [[hadn't brought|had not brought::not/bring]] it, I would never have got the job. Looking back, I wish I [[had prepared|'d prepared::prepare]] more questions of my own, but it [[was|is]] my portfolio that made the difference.",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "He warned me ___ the dog.", options: ["not touching", "not to touch", "don't touch"], answer: 1 },
          { prompt: "Little ___ that she was being followed.", options: ["she knew", "did she know", "she did know"], answer: 1 },
          { prompt: "___ you see Tom, give him my regards.", options: ["Should", "Would", "Had"], answer: 0 },
          { prompt: "It's high time we ___ a decision.", options: ["make", "made", "will make"], answer: 1 },
          { prompt: "She denied ___ the documents.", options: ["to lose", "losing", "lose"], answer: 1 },
          { prompt: "If I had more time, I ___ the course last year.", options: ["would take", "would have taken", "had taken"], answer: 1 },
        ],
      },
    ],
  }),
  R.practice("revision-3-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "I'll stand [[by]] you whatever happens.",
          "He made [[up]] a story about losing his keys.",
          "Keep [[off]] the subject of politics at dinner, please.",
          "The thieves made [[off]] with the cash.",
          "What does BBC stand [[for]]?",
          "I can't keep [[up]] with all these changes.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the reporting verbs with their patterns.",
        pairs: [
          { left: "accuse", right: "sb of doing sth" },
          { left: "suggest", right: "doing sth / that sb (should) do sth" },
          { left: "promise", right: "to do sth" },
          { left: "warn", right: "sb not to do sth" },
          { left: "apologise", right: "for doing sth" },
          { left: "deny", right: "doing sth" },
        ],
      },
    ],
  }),
  R.practice("revision-3-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'Don't forget to call me,' Mum said to me.", keyword: "reminded", before: "Mum", after: "her.", answers: ["reminded me to call"] },
          { source: "I've never tasted such awful coffee.", keyword: "have", before: "Never", after: "such awful coffee.", answers: ["have I tasted"] },
          { source: "If I hadn't seen it, I wouldn't have believed it.", keyword: "had", before: "", after: "it, I wouldn't have believed it.", answers: ["Had I not seen"] },
          { source: "I'm sorry I didn't listen to you.", keyword: "wish", before: "I", after: "to you.", answers: ["wish I had listened", "wish I'd listened"] },
        ],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "She told me that she will call me later.", answers: ["She told me that she would call me later."] },
          { sentence: "Not only he lied, but he also stole.", answers: ["Not only did he lie, but he also stole."] },
          { sentence: "If I were you, I'd apologise." },
          { sentence: "I wish I didn't eat so much last night.", answers: ["I wish I hadn't eaten so much last night.", "I wish I had not eaten so much last night."] },
          { sentence: "He suggested me to see a doctor.", answers: ["He suggested that I see a doctor.", "He suggested that I should see a doctor.", "He advised me to see a doctor."] },
        ],
      },
    ],
  }),
  R.quiz("revision-3-quiz", [
    qe("r1", "'I'll do it tomorrow,' he said. → He said he ___ it the next day.", "'I'll do it tomorrow,' he said. → He said he ___ it the next day.", ["will do", "would do", "did", "does"], "b"),
    qe("r2", "Which is correct?", "Що правильно?", ["Hardly I had arrived when…", "Hardly had I arrived when…", "Hardly had I arrived than…", "Hardly I arrived when…"], "b"),
    qe("r3", "Which is correct?", "Що правильно?", ["What I need it is sleep.", "What I need is sleep.", "That I need is sleep.", "What do I need is sleep."], "b"),
    qe("r4", "Which is correct?", "Що правильно?", ["Were I you, I'd go.", "Was I you, I'd go.", "Had I you, I'd go.", "Would I you, I'd go."], "a"),
  ]),
]);
