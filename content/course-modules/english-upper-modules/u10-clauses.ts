import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("clauses-linking", englishUpperPlan);

export const clausesUpperModule = P.module([
  P.lecture("relative-clauses-upper"),
  P.practice("relative-clauses-upper-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Join the sentences with a relative clause. Use commas where needed.",
        items: [
          { source: "Our new manager starts on Monday. She used to work in Berlin.", lead: "Our new manager, ___, starts on Monday.", answers: ["who used to work in Berlin"] },
          { source: "He passed all his exams. This surprised everyone.", lead: "He passed all his exams, ___.", answers: ["which surprised everyone"] },
          { source: "That's the colleague. I share an office with him.", lead: "That's the colleague ___.", answers: ["with whom I share an office", "I share an office with", "who I share an office with", "that I share an office with"] },
          { source: "I met a writer. Her novels have sold millions.", lead: "I met a writer ___.", answers: ["whose novels have sold millions"] },
          { source: "The day was cold and wet. We moved house on that day.", lead: "The day ___ was cold and wet.", answers: ["we moved house", "when we moved house", "on which we moved house", "that we moved house"] },
          { source: "The people who were waiting outside were cold.", lead: "The people ___ outside were cold.", answers: ["waiting"] },
        ],
      },
      {
        kind: "word-bank",
        instructions: "Complete the text with the words from the bank.",
        layout: "text",
        text: "Edinburgh, [[where]] I studied for four years, is a city [[which]] never stops surprising me. The castle, [[whose]] walls are almost a thousand years old, stands above the old town. Students, most of [[whom]] come from abroad, fill the cafés. August, [[when]] the festival takes place, is the busiest month – [[which]] is why I always go in September.",
        reuse: true,
        extra: ["what", "who"],
      },
    ],
  }),
  P.lecture("adverbial-clauses"),
  P.practice("adverbial-clauses-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "[[*Although/Despite]] it was late, we went for a walk.",
          "[[Although/*Despite]] the late hour, we went for a walk.",
          "I'll lend you my car [[*as long as/in case]] you bring it back tomorrow.",
          "Take some cash [[*in case/as long as]] the card machine doesn't work.",
          "She studied hard [[*so as to/so that to]] pass the exam.",
          "We left early [[*so that/in order to]] we wouldn't miss the train.",
          "My sister loves crowds, [[*whereas/despite]] I prefer peace and quiet.",
          "[[*Much as/However]] I like him, I can't agree with him.",
          "[[*However/Although]] hard he tried, he couldn't open the door.",
        ].join("\n"),
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It was raining, but they played the match.", keyword: "spite", before: "They played the match", after: "rain.", answers: ["in spite of the"] },
          { source: "The film was so boring that we left early.", keyword: "such", before: "It was", after: "that we left early.", answers: ["such a boring film"] },
          { source: "I'm saving money because I want to buy a car.", keyword: "order", before: "I'm saving money", after: "a car.", answers: ["in order to buy"] },
          { source: "Even though he's rich, he isn't happy.", keyword: "despite", before: "He isn't happy", after: "rich.", answers: ["despite being", "despite the fact he's", "despite the fact he is"] },
          { source: "The flight was cancelled because of the fog.", keyword: "due", before: "The flight was cancelled", after: "the fog.", answers: ["due to"] },
        ],
      },
    ],
  }),
  P.lecture("linking-words-upper"),
  P.practice("linking-words-upper-practice", {
    sections: [
      {
        kind: "match",
        instructions: "Match the linking words with their function.",
        pairs: [
          { left: "furthermore, moreover, in addition", right: "adding a point" },
          { left: "nevertheless, on the other hand, however", right: "contrasting" },
          { left: "consequently, as a result, therefore", right: "giving a result" },
          { left: "owing to, due to, on account of", right: "giving a cause (+ noun)" },
          { left: "for instance, such as, namely", right: "giving examples" },
          { left: "to sum up, all in all, in conclusion", right: "summarising" },
          { left: "apart from, except for", right: "making an exception" },
        ],
      },
      {
        kind: "word-bank",
        instructions: "Complete the essay with the linking words from the bank.",
        layout: "text",
        text: "Should cars be banned from city centres? [[Firstly]], cars cause pollution, which damages people's health. [[Moreover]], traffic makes cities noisy and dangerous. [[On the other hand]], many people depend on their cars, [[for instance]] elderly people and parents with small children. [[Consequently]], a complete ban could be unfair. [[All in all]], I believe cars should be limited rather than banned.",
        extra: ["Despite", "Whereas"],
      },
    ],
  }),
  P.lecture("u10-words"),
  P.practice("u10-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "The match was postponed [[owing]] to bad weather.",
          "She was promoted [[thanks]] to her hard work.",
          "[[Despite]] the cost, the project went ahead.",
          "They left early [[for]] fear of missing the train.",
          "We changed our plans [[because]] of the strike.",
          "Everyone was invited [[apart]] from me.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct option.",
        layout: "lines",
        text: [
          "The trip was cancelled [[*on account of/on account]] the storm.",
          "[[*In spite of/In spite]] his injury, he finished the race.",
          "We stayed at home [[*instead of/instead]] going out.",
          "[[*As a result of/As a result]] the delay, we missed our flight.",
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
          { left: "go ahead", right: "start or continue (as planned)" },
          { left: "go back on", right: "break (a promise)" },
          { left: "go down with", right: "become ill with" },
          { left: "go in for", right: "enter (a competition); enjoy as a hobby" },
          { left: "go off", right: "explode; ring; go bad; stop liking" },
          { left: "go through", right: "experience (something difficult); examine" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "Despite the rain, the concert went [[ahead]].",
          "He never goes [[back on]] his word.",
          "Half the office has gone [[down with]] flu.",
          "Are you going to go [[in for]] the photography competition?",
          "I've gone [[off]] coffee – I prefer tea now.",
          "She went [[through]] a difficult time after the divorce.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u10-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "text",
        text: "Social media has many benefits. [[Firstly::FIRST]], it allows people to stay in touch [[regardless::REGARD]] of distance. [[Additionally::ADDITION]], it is a useful source of [[entertainment::ENTERTAIN]]. However, there are [[serious::SERIOUSLY]] risks. Many young people suffer from [[loneliness::LONELY]] and low self-esteem. [[Consequently::CONSEQUENCE]], parents should keep an eye on their children's online activity.",
      },
    ],
  }),
  P.practice("u10-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "Despite it was raining, we went out.", answers: ["Although it was raining, we went out.", "Despite the rain, we went out.", "Despite the fact that it was raining, we went out."] },
          { sentence: "My brother, that lives in Rome, is a chef.", answers: ["My brother, who lives in Rome, is a chef."] },
          { sentence: "This is the house where I was born in.", answers: ["This is the house where I was born.", "This is the house I was born in.", "This is the house which I was born in."] },
          { sentence: "I'll call you as soon as I'll arrive.", answers: ["I'll call you as soon as I arrive.", "I will call you as soon as I arrive."] },
          { sentence: "She left early so that she could catch the bus." },
          { sentence: "In spite of he was tired, he kept working.", answers: ["In spite of being tired, he kept working.", "Although he was tired, he kept working."] },
          { sentence: "The man who's car was stolen called the police.", answers: ["The man whose car was stolen called the police."] },
        ],
      },
    ],
  }),
  P.practice("u10-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Although the hotel was expensive, it was dirty.", keyword: "despite", before: "The hotel was dirty", after: "expensive.", answers: ["despite being"] },
          { source: "I'll take an umbrella because it might rain.", keyword: "case", before: "I'll take an umbrella", after: "rains.", answers: ["in case it"] },
          { source: "We didn't go out because of the storm.", keyword: "owing", before: "We didn't go out", after: "storm.", answers: ["owing to the"] },
          { source: "She speaks four languages and she also plays the violin.", keyword: "addition", before: "", after: "four languages, she plays the violin.", answers: ["In addition to speaking"] },
          { source: "Everyone came except Tom.", keyword: "apart", before: "Everyone came", after: "Tom.", answers: ["apart from"] },
        ],
      },
    ],
  }),
  P.practice("u10-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Discuss whether everyone should work from home. Give your opinion as B, using the cues and linking words.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "I think everyone should work from home. What do you think?" },
          { role: 1, cue: "(although / save time / can feel isolated)", answers: ["Although you save time, you can feel isolated", "Although it saves time, you can feel isolated", "Although we save time, we can feel isolated"] },
          { role: 0, text: "But surely people are more productive at home?" },
          { role: 1, cue: "(some are; however / others / need a routine)", answers: ["Some are; however, others need a routine", "Some are. However, others need a routine", "Some are, however others need a routine"] },
          { role: 0, text: "So what's your conclusion?" },
          { role: 1, cue: "(all in all / a mix of both / be / best)", answers: ["All in all, a mix of both is best", "All in all, a mix of both is the best"] },
        ],
      },
    ],
  }),
  P.practice("u10-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write an opinion essay: 'Is it better to rent or to buy a home?'",
        brief: "Introduce the topic, give two or three arguments with examples, consider the other side, and conclude. Use relative clauses and a wide range of linking words.\n\nWrite 150–220 words.",
        minWords: 150,
        maxWords: 220,
        checks: [
          { id: "listing", label: "listing points (firstly, secondly, finally…)", pattern: "\\b(firstly|secondly|thirdly|finally|to begin with|lastly)\\b", min: 2 },
          { id: "adding", label: "adding (moreover, furthermore, in addition, what is more)", pattern: "\\b(moreover|furthermore|in addition|what is more|what's more|besides)\\b" },
          { id: "contrast", label: "contrast (however, nevertheless, on the other hand, whereas, although)", pattern: "\\b(however|nevertheless|on the other hand|whereas|although|even though|despite|in spite of)\\b", min: 2 },
          { id: "example", label: "examples (for example, for instance, such as)", pattern: "\\b(for example|for instance|such as)\\b" },
          { id: "relative", label: "a relative clause (who, which, whose, where)", pattern: "\\b(who|which|whose|where)\\b" },
          { id: "conclusion", label: "a conclusion (in conclusion, to sum up, all in all)", pattern: "\\b(in conclusion|to sum up|all in all|to conclude|on balance)\\b" },
        ],
        model: "Is it better to rent or to buy a home?\n\nFor many young people, buying a home is a dream which seems harder to achieve every year. In my opinion, buying is better in the long run, although renting has clear advantages.\n\nFirstly, a mortgage is an investment. Every payment, which would otherwise go to a landlord, increases the value of something you own. Moreover, owners can decorate and change their homes as they wish, whereas tenants often need permission even to hang a picture.\n\nOn the other hand, renting offers flexibility. People whose jobs require them to move, such as nurses or engineers, may find owning a house a burden. In addition, tenants do not have to pay for repairs.\n\nNevertheless, rents rise every year, and tenants can be asked to leave at short notice. Finally, owning a home gives a sense of security that renting rarely does.\n\nAll in all, renting suits people who need freedom, but for most people, buying is the wiser choice.",
      },
    ],
  }),
  P.quiz("u10-quiz", [
    qe("which-clause", "In 'He passed, which surprised everyone', what does 'which' refer to?", "У реченні 'He passed, which surprised everyone' до чого стосується 'which'?", ["everyone", "the whole clause 'he passed'", "him", "nothing"], "b"),
    qe("despite", "Which is correct?", "Що правильно?", ["Despite of the rain…", "Despite the rain…", "Despite it rained…", "Although the rain…"], "b"),
    qe("in-case", "'Take a coat in case it gets cold.' means…", "'Take a coat in case it gets cold.' означає…", ["Take it only if it gets cold", "Take it as a precaution", "Don't take it", "It is cold now"], "b"),
    qe("whereas", "Which word shows contrast between two facts?", "Яке слово показує протиставлення двох фактів?", ["whereas", "therefore", "moreover", "namely"], "a"),
    qe("reduced", "'The people waiting outside…' is a short form of…", "'The people waiting outside…' — скорочена форма від…", ["The people who waited outside", "The people who were waiting outside", "The people waited outside", "The people whose waiting outside"], "b"),
  ]),
  P.practice("progress-test-5", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "If I ___ you, I'd take the job.", options: ["am", "were", "would be"], answer: 1 },
          { prompt: "If she had left earlier, she ___ here now.", options: ["would be", "will be", "would have been"], answer: 0 },
          { prompt: "___ you have any problems, call me.", options: ["Should", "Would", "Unless"], answer: 0 },
          { prompt: "I wish you ___ making that noise!", options: ["stopped", "would stop", "had stopped"], answer: 1 },
          { prompt: "It's high time you ___ a decision.", options: ["make", "made", "will make"], answer: 1 },
          { prompt: "The man ___ car was stolen called the police.", options: ["who", "whose", "which"], answer: 1 },
          { prompt: "___ the traffic, we arrived on time.", options: ["Although", "Despite", "However"], answer: 1 },
          { prompt: "Take some water ___ you get thirsty.", options: ["in case", "unless", "so that"], answer: 0 },
          { prompt: "He's clever. ___, he's lazy.", options: ["However", "Although", "Despite"], answer: 0 },
          { prompt: "The meeting will go ___ as planned.", options: ["off", "ahead", "through"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I didn't have your number, so I couldn't call you.", keyword: "had", before: "If I", after: "number, I could have called you.", answers: ["had had your"] },
          { source: "I regret not studying harder at school.", keyword: "wish", before: "I", after: "harder at school.", answers: ["wish I had studied", "wish I'd studied"] },
          { source: "Even though it was cold, we swam in the sea.", keyword: "spite", before: "We swam in the sea", after: "cold.", answers: ["in spite of the", "in spite of it being"] },
          { source: "My sister lives in Oslo. She is a nurse.", keyword: "who", before: "My sister,", after: "Oslo, is a nurse.", answers: ["who lives in"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "Unless you [[hurry::hurry]], you'll miss the bus.",
          "I'd rather you [[didn't tell|did not tell::not/tell]] anyone.",
          "But [[for]] your help, I would have failed.",
          "He was late, [[which]] annoyed everyone.",
          "She left early so [[that]] she could catch the train.",
        ].join("\n"),
      },
    ],
  }),
]);
