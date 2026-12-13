import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES } from "./u01-tenses";

const R = planned("revision-4", englishUpperPlan);
const V = planned("reference", englishUpperPlan);

export const upperRevision4Module = R.module([
  R.practice("revision-4-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Complete the text with one word or the correct form of the word in brackets.",
        layout: "letter",
        text: "Dear Ms Grant,\n\nI am writing [[to complain::complain]] about the service I received at your hotel last weekend. On arrival, I was told that my room [[had not been cleaned|hadn't been cleaned::not/clean]]. Not only [[did]] I have to wait two hours, but nobody offered me [[an]] apology. When I asked [[whether|if]] I could speak to the manager, the receptionist said he [[was::be]] busy. Had I known this, I [[would have stayed|'d have stayed::stay]] elsewhere. I would be grateful if you [[could|would]] refund the cost of the first night.\n\nYours sincerely,\nPaul Hart",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "By the end of the year, she ___ here for a decade.", options: ["will work", "will have been working", "has worked"], answer: 1 },
          { prompt: "I regret ___ him my password.", options: ["to give", "giving", "give"], answer: 1 },
          { prompt: "He's ___ the most talented player in the team.", options: ["by far", "far", "very"], answer: 0 },
          { prompt: "You ___ have told me – I could have helped!", options: ["must", "should", "can"], answer: 1 },
          { prompt: "The museum is believed ___ in the 1800s.", options: ["to build", "to have been built", "building"], answer: 1 },
          { prompt: "Seldom ___ such a generous offer.", options: ["we receive", "do we receive", "we do receive"], answer: 1 },
          { prompt: "If he ___ more careful, he wouldn't have crashed.", options: ["was", "had been", "would be"], answer: 1 },
          { prompt: "Neither of the answers ___ right.", options: ["is", "are", "were"], answer: 0 },
        ],
      },
    ],
  }),
  R.practice("revision-4-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "It turned [[out]] that she was right all along.",
          "Can you stand [[in]] for me at the meeting?",
          "We've run [[out]] of ideas.",
          "Don't give [[up]] – you're nearly there!",
          "They set [[up]] the business in 2015.",
          "I couldn't make [[out]] what he was saying.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the words that are often confused with their meanings.",
        pairs: [
          { left: "lend", right: "give something for a time" },
          { left: "borrow", right: "take something for a time" },
          { left: "raise", right: "lift or increase something" },
          { left: "rise", right: "go up (no object)" },
          { left: "remind", right: "make someone remember" },
          { left: "sensible", right: "showing good judgement" },
        ],
      },
    ],
  }),
  R.practice("revision-4-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I only found out the truth when I read his diary.", keyword: "until", before: "Not", after: "his diary did I find out the truth.", answers: ["until I read"] },
          { source: "'You shouldn't drive so fast,' my father said to me.", keyword: "advised", before: "My father", after: "so fast.", answers: ["advised me not to drive"] },
          { source: "Someone has broken into our car.", keyword: "been", before: "Our car", after: ".", answers: ["has been broken into"] },
          { source: "I'm sure she didn't see the sign.", keyword: "can't", before: "She", after: "the sign.", answers: ["can't have seen"] },
        ],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "I'm living here since 2015.", answers: ["I've lived here since 2015.", "I have lived here since 2015.", "I've been living here since 2015.", "I have been living here since 2015."] },
          { sentence: "She suggested me to apply for the job.", answers: ["She suggested that I apply for the job.", "She suggested that I should apply for the job.", "She advised me to apply for the job."] },
          { sentence: "Never I have felt so happy.", answers: ["Never have I felt so happy."] },
          { sentence: "If I would know the answer, I'd tell you.", answers: ["If I knew the answer, I'd tell you.", "If I knew the answer, I would tell you."] },
          { sentence: "None of us knew what to do." },
        ],
      },
    ],
  }),
  R.practice("final-test", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "I ___ a lot of interesting people since I moved here.", options: ["met", "have met", "had met"], answer: 1 },
          { prompt: "When I was a child, we ___ to the seaside every summer.", options: ["would go", "were going", "had gone"], answer: 0 },
          { prompt: "Don't call at seven – we ___ dinner.", options: ["will have", "will be having", "will have had"], answer: 1 },
          { prompt: "She pretended ___ me.", options: ["not to see", "not seeing", "to not seeing"], answer: 0 },
          { prompt: "This is ___ best meal I've ever had.", options: ["by far the", "far the", "very the"], answer: 0 },
          { prompt: "The ___ of the bridge took five years.", options: ["construct", "construction", "constructive"], answer: 1 },
          { prompt: "You ___ have bought milk – there's plenty.", options: ["mustn't", "needn't", "couldn't"], answer: 1 },
          { prompt: "He is said ___ a fortune in the 1990s.", options: ["to make", "to have made", "making"], answer: 1 },
          { prompt: "She accused me ___ her phone.", options: ["of taking", "to take", "for taking"], answer: 0 },
          { prompt: "No sooner had I arrived ___ the meeting started.", options: ["when", "than", "then"], answer: 1 },
          { prompt: "___ I known, I would have helped.", options: ["If", "Had", "Should"], answer: 1 },
          { prompt: "___ his illness, he finished the marathon.", options: ["Although", "Despite", "However"], answer: 1 },
          { prompt: "A number of people ___ complained.", options: ["has", "have", "is"], answer: 1 },
          { prompt: "'I'm tired.' '___.'", options: ["So am I", "So I am", "Neither am I"], answer: 0 },
          { prompt: "Could you ___ me a favour?", options: ["make", "do", "give"], answer: 1 },
          { prompt: "The plane took ___ an hour late.", options: ["off", "out", "up"], answer: 0 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete with the correct form of the word in capitals.",
        layout: "lines",
        text: [
          "We apologise for the [[inconvenience::CONVENIENT]].",
          "Her [[explanation::EXPLAIN]] was very clear.",
          "It was [[irresponsible::RESPONSIBLE]] to leave the door open.",
          "He drives very [[carelessly::CARE]].",
          "There's a strong [[possibility::POSSIBLE]] of snow.",
          "The new rules will [[strengthen::STRONG]] the law.",
        ].join("\n"),
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I've never seen such a beautiful view.", keyword: "most", before: "It's the", after: "I've ever seen.", answers: ["most beautiful view"] },
          { source: "'I didn't steal the money,' said the man.", keyword: "denied", before: "The man", after: "the money.", answers: ["denied stealing", "denied having stolen"] },
          { source: "It's a pity I can't come to your wedding.", keyword: "wish", before: "I", after: "to your wedding.", answers: ["wish I could come"] },
          { source: "A mechanic is repairing my car.", keyword: "having", before: "I", after: ".", answers: ["am having my car repaired", "'m having my car repaired"] },
        ],
      },
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "The news are very good.", answers: ["The news is very good."] },
          { sentence: "He made his homework quickly.", answers: ["He did his homework quickly."] },
          { sentence: "What I need is a holiday." },
          { sentence: "She asked me where was I going.", answers: ["She asked me where I was going."] },
          { sentence: "Despite it was cold, we went out.", answers: ["Although it was cold, we went out.", "Despite the cold, we went out."] },
        ],
      },
    ],
  }),
  R.quiz("revision-4-quiz", [
    qe("r1", "Which sentence is correct?", "Яке речення правильне?", ["I've seen him yesterday.", "I saw him yesterday.", "I had seen him yesterday.", "I've been seeing him yesterday."], "b"),
    qe("r2", "Which is correct?", "Що правильно?", ["He stopped to smoke ten years ago (he quit).", "He stopped smoking ten years ago.", "He stopped smoke ten years ago.", "He stopped to smoking ten years ago."], "b"),
    qe("r3", "'If it hadn't rained, we would be at the beach now.' This is…", "'If it hadn't rained, we would be at the beach now.' Це…", ["a second conditional", "a third conditional", "a mixed conditional", "a zero conditional"], "c"),
    qe("r4", "Which is correct?", "Що правильно?", ["Little I knew about it.", "Little did I know about it.", "Little knew I about it.", "Little I did know about it."], "b"),
    qe("r5", "Which is correct?", "Що правильно?", ["Each of them have a car.", "Each of them has a car.", "Every of them has a car.", "Each them has a car."], "b"),
  ]),
]);

const row = (inf: string, past: string, participle: string) => [inf, `[[${past}]]`, `[[${participle}]]`];

export const upperReferenceModule = V.module([
  V.lecture("reference-patterns"),
  V.practice("irregular-verbs-upper", {
    sections: [
      {
        kind: "table",
        instructions: "Write the past simple and past participle of these less common irregular verbs.",
        columns: ["Infinitive", "Past simple", "Past participle"],
        rows: [
          row("arise", "arose", "arisen"),
          row("bear", "bore", "born|borne"),
          row("bind", "bound", "bound"),
          row("cling", "clung", "clung"),
          row("forbid", "forbade|forbad", "forbidden"),
          row("forecast", "forecast|forecasted", "forecast|forecasted"),
          row("lean", "leant|leaned", "leant|leaned"),
          row("overcome", "overcame", "overcome"),
          row("seek", "sought", "sought"),
          row("slide", "slid", "slid"),
          row("sow", "sowed", "sown|sowed"),
          row("strive", "strove|strived", "striven|strived"),
          row("swear", "swore", "sworn"),
          row("tread", "trod", "trodden"),
          row("undergo", "underwent", "undergone"),
          row("withdraw", "withdrew", "withdrawn"),
        ],
      },
      {
        kind: "dictation",
        instructions: "Listen and write the sentences.",
        items: [
          { text: "Several problems arose during the meeting." },
          { text: "She has undergone two operations this year." },
          { text: "The company withdrew its offer." },
        ],
      },
    ],
  }),
  V.practice("dependent-prepositions-drill", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the prepositions from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "She's very good [[at]] solving problems.",
          "I'm not responsible [[for]] his mistakes.",
          "There's been an increase [[in]] crime.",
          "He was accused [[of]] cheating.",
          "We're looking forward [[to]] the holidays.",
          "This bag is similar [[to]] mine.",
          "She insisted [[on]] paying.",
          "Can you protect yourself [[from]] the sun?",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match each word with the preposition that follows it.",
        pairs: [
          { left: "depend", right: "on" },
          { left: "consist", right: "of" },
          { left: "apologise", right: "for" },
          { left: "object", right: "to" },
          { left: "succeed", right: "in" },
          { left: "prevent sb", right: "from" },
          { left: "agree", right: "with" },
        ],
      },
    ],
  }),
]);
