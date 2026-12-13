import { planned } from "./shared";

const P = planned("start");

export const startModule = P.module([
  P.lecture("how-the-course-works"),
  P.practice("playground-tour", {
    sections: [
      { kind: "cloze", instructions: "Type the verb in brackets in the right form.", text: "My sister [[works::work]] in a bank." },
      { kind: "word-bank", instructions: "Click a word, then the gap.", text: "I'm waiting [[for]] the bus.", extra: ["at"] },
      { kind: "pick-word", instructions: "Click the right word.", text: "She [[*doesn't/don't]] like coffee." },
      { kind: "multiple-choice", instructions: "Choose A, B or C.", items: [{ prompt: "'Where's Tom?' 'He ___ a shower.'", options: ["has", "is having", "have"], answer: 1 }] },
      {
        kind: "sort",
        instructions: "Put the words into the right group.",
        groups: [
          { id: "food", label: "Food" },
          { id: "drink", label: "Drinks" },
        ],
        items: [
          { text: "bread", group: "food" },
          { text: "tea", group: "drink" },
          { text: "cheese", group: "food" },
          { text: "juice", group: "drink" },
        ],
      },
      { kind: "unscramble", instructions: "Click the words in the right order.", items: [{ words: ["Where", "do", "you", "live?"] }] },
      { kind: "insert-word", instructions: "Click the place where the word in brackets goes.", items: [{ sentence: "I get up at seven.", word: "always", positions: [1] }] },
      { kind: "find-error", instructions: "Click the wrong word and correct it.", items: [{ sentence: "He go to school by bus.", answers: ["He goes to school by bus."] }] },
      {
        kind: "match",
        instructions: "Click a word on the left, then its opposite on the right.",
        pairs: [
          { left: "hot", right: "cold" },
          { left: "early", right: "late" },
          { left: "cheap", right: "expensive" },
        ],
      },
      {
        kind: "dialogue",
        instructions: "Listen to A, then answer as B. Type, or press the microphone and speak.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Hi! How are you?" },
          { role: 1, cue: "(fine / thanks)", answers: ["I'm fine, thanks", "Fine, thanks", "I am fine, thanks", "I'm fine, thank you"] },
        ],
      },
      { kind: "dictation", instructions: "Press Listen and write what you hear.", items: [{ text: "The weather is lovely today." }] },
    ],
  }),
  P.practice("placement-check", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "Look! It ___.", options: ["snows", "is snowing", "has snowed"], answer: 1 },
          { prompt: "I ___ him since we were at school.", options: ["know", "knew", "have known"], answer: 2 },
          { prompt: "While I ___ dinner, the phone rang.", options: ["cooked", "was cooking", "had cooked"], answer: 1 },
          { prompt: "This time tomorrow I ___ on a beach.", options: ["will lie", "will be lying", "lie"], answer: 1 },
          { prompt: "You ___ wear a uniform. It's optional.", options: ["mustn't", "don't have to", "can't"], answer: 1 },
          { prompt: "The bridge ___ in 1890.", options: ["built", "was built", "has built"], answer: 1 },
          { prompt: "If I ___ you, I'd apologise.", options: ["am", "were", "would be"], answer: 1 },
          { prompt: "That's the woman ___ son plays for Chelsea.", options: ["who", "whose", "which"], answer: 1 },
          { prompt: "She asked me where ___.", options: ["did I live", "I lived", "do I live"], answer: 1 },
          { prompt: "I'm having my car ___ tomorrow.", options: ["repair", "repaired", "repairing"], answer: 1 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "I'm looking forward to [[seeing::see]] you.",
          "He's too young [[to drive::drive]] a car.",
          "If it rains tomorrow, we [[will stay|'ll stay::stay]] at home.",
          "I wish I [[had::have]] more free time.",
          "There isn't [[much::much/many]] milk left.",
        ].join("\n"),
      },
      {
        kind: "key-word",
        instructions: "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.",
        items: [
          { source: "I've never eaten sushi before.", keyword: "time", before: "It's the first", after: "eaten sushi.", answers: ["time I have", "time I've"] },
          { source: "Somebody stole my bike yesterday.", keyword: "was", before: "My bike", after: "yesterday.", answers: ["was stolen"] },
          { source: "\"Don't be late,\" Mum said to me.", keyword: "told", before: "Mum", after: "late.", answers: ["told me not to be"] },
        ],
      },
    ],
  }),
]);
