import { planned, qe } from "./shared";

const P = planned("passive");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const passiveModule = P.module([
  P.lecture("passive-forms"),
  P.practice("passive-forms-practice", {
    sections: [
      {
        kind: "table",
        instructions: "Complete the table with the passive forms of 'clean the room'.",
        columns: ["Tense", "Active", "Passive"],
        rows: [
          ["present simple", "They clean the room.", "The room [[=is cleaned]]."],
          ["present continuous", "They are cleaning the room.", "The room [[is being cleaned]]."],
          ["past simple", "They cleaned the room.", "The room [[was cleaned]]."],
          ["past continuous", "They were cleaning the room.", "The room [[was being cleaned]]."],
          ["present perfect", "They have cleaned the room.", "The room [[has been cleaned]]."],
          ["past perfect", "They had cleaned the room.", "The room [[had been cleaned]]."],
          ["future simple", "They will clean the room.", "The room [[will be cleaned]]."],
          ["future perfect", "They will have cleaned the room.", "The room [[will have been cleaned]]."],
          ["modal", "They must clean the room.", "The room [[must be cleaned]]."],
          ["-ing form", "I hate them cleaning my room.", "I hate my room [[being cleaned]]."],
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct passive form.",
        layout: "lines",
        text: [
          "English [[is spoken::speak]] all over the world.",
          "The Eiffel Tower [[was built::build]] for the 1889 World's Fair.",
          "Your car [[is being repaired::repair]] at the moment. It'll be ready at five.",
          "Three people [[have been arrested::arrest]] since the robbery.",
          "The winners [[will be announced::announce]] tomorrow.",
          "When we arrived, the food [[had already been eaten::already/eat]].",
          "This letter [[must be signed::must/sign]] by the manager.",
          "The road [[was being repaired::repair]] when we drove past.",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("passive-uses"),
  P.practice("active-to-passive", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Turn the sentences into the passive. Use 'by' only where the agent is important.",
        items: [
          { source: "Someone stole my bike last night.", lead: "My bike ___ last night.", answers: ["was stolen"] },
          { source: "Shakespeare wrote 'Hamlet'.", lead: "'Hamlet' ___.", answers: ["was written by Shakespeare"] },
          { source: "They are building a new hospital.", lead: "A new hospital ___.", answers: ["is being built"] },
          { source: "They gave Ann a prize.", lead: "Ann ___ a prize.", answers: ["was given"] },
          { source: "People say that he is very rich.", lead: "It ___ that he is very rich.", answers: ["is said"] },
          { source: "People believe that the painting is a fake.", lead: "The painting ___ a fake.", answers: ["is believed to be"] },
          { source: "Somebody should tell him the truth.", lead: "He ___ the truth.", answers: ["should be told"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "They will deliver the furniture on Monday.", keyword: "delivered", before: "The furniture", after: "on Monday.", answers: ["will be delivered"] },
          { source: "Nobody has cleaned this room for weeks.", keyword: "been", before: "This room", after: "for weeks.", answers: ["hasn't been cleaned", "has not been cleaned"] },
          { source: "People think he lives abroad.", keyword: "thought", before: "He", after: "abroad.", answers: ["is thought to live"] },
          { source: "The firm employs 200 people.", keyword: "by", before: "200 people", after: "the firm.", answers: ["are employed by"] },
          { source: "Someone was following us.", keyword: "being", before: "We", after: ".", answers: ["were being followed"] },
        ],
      },
    ],
  }),
  P.practice("passive-in-texts", {
    sections: [
      {
        kind: "cloze",
        instructions: "How is chocolate made? Put the verbs in brackets into the present simple passive.",
        layout: "text",
        text: "Chocolate [[is made::make]] from cocoa beans, which [[are grown::grow]] in hot countries such as Ghana. First, the beans [[are picked::pick]] by hand and left to ferment. Then they [[are dried::dry]] in the sun and [[sent::send]] to factories. There the beans [[are roasted::roast]] and [[ground::grind]] into a paste. Finally, sugar and milk [[are added::add]], and the mixture [[is poured::pour]] into moulds.",
      },
      {
        kind: "unscramble",
        instructions: "Put the words in order to make news headlines as full sentences.",
        items: [
          { words: ["A", "rare", "painting", "has", "been", "stolen", "from", "the", "museum."] },
          { words: ["The", "match", "was", "called", "off", "because", "of", "the", "snow."] },
          { words: ["Two", "climbers", "were", "rescued", "by", "helicopter."] },
          { words: ["A", "new", "bridge", "will", "be", "opened", "next", "month."] },
        ],
      },
    ],
  }),
  P.lecture("u06-words"),
  P.practice("u06-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in by, with or of.",
        layout: "lines",
        reuse: true,
        text: [
          "This table is made [[of]] wood.",
          "The door was opened [[with]] a key.",
          "'The Starry Night' was painted [[by]] Van Gogh.",
          "The salad is made [[with]] fresh herbs.",
          "He was hit [[by]] a falling branch.",
          "The bottle was filled [[with]] water.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "The letter was written [[*by/with]] my grandmother.",
          "It was written [[by/*with]] a pencil.",
          "Paper is made [[*from/of]] wood.",
          "The cake was covered [[*with/by]] chocolate.",
          "The novel was translated [[from/*into]] twenty languages.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u06-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "cut down (on)", right: "reduce the amount of something" },
          { left: "cut off", right: "disconnect; isolate" },
          { left: "cut out", right: "remove; stop eating or doing something" },
          { left: "cut in", right: "interrupt" },
          { left: "cut up", right: "cut into small pieces" },
        ],
        extra: ["become shorter"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "The doctor told me to cut [[down]] on sugar.",
          "Our electricity was cut [[off]] because we hadn't paid the bill.",
          "The village was cut [[off]] by the floods.",
          "I've cut [[out]] chocolate completely.",
          "Please don't cut [[in]] while I'm speaking.",
          "Cut [[up]] the vegetables and put them in the pan.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u06-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "They make these watches in Switzerland.", keyword: "are", before: "These watches", after: "Switzerland.", answers: ["are made in"] },
          { source: "Someone has broken the window.", keyword: "been", before: "The window", after: ".", answers: ["has been broken"] },
          { source: "People say the castle is haunted.", keyword: "said", before: "The castle", after: "haunted.", answers: ["is said to be"] },
          { source: "They didn't invite me to the party.", keyword: "wasn't", before: "I", after: "to the party.", answers: ["wasn't invited"] },
          { source: "You must switch off your phone.", keyword: "be", before: "Your phone", after: "off.", answers: ["must be switched"] },
        ],
      },
    ],
  }),
  P.practice("u06-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Tell a friend how your favourite product is made. Use the passive and the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "This bread is delicious! Where is it made?" },
          { role: 1, cue: "(make / in a small bakery near my house)", answers: ["It's made in a small bakery near my house", "It is made in a small bakery near my house"] },
          { role: 0, text: "What is it made from?" },
          { role: 1, cue: "(make from / organic flour, water and salt)", answers: ["It's made from organic flour, water and salt", "It is made from organic flour, water and salt"] },
          { role: 0, text: "Is it baked every day?" },
          { role: 1, cue: "(yes / bake / every morning at five)", answers: ["Yes, it's baked every morning at five", "Yes, it is baked every morning at five"] },
          { role: 0, text: "Amazing. How long has the bakery been there?" },
          { role: 1, cue: "(open / in 1950)", answers: ["It was opened in 1950"] },
        ],
      },
    ],
  }),
  P.practice("u06-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a short news report for a local website about an event in your town (a robbery, a rescue, a new building…).",
        brief: "News reports use the passive when we don't know or don't care who did something: 'A man was arrested…', 'The road has been closed…', 'It is believed that…'.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "past-passive", label: "the past passive: was/were + past participle", pattern: "\\b(was|were)\\s+(\\w+ly\\s+)?\\w+(ed|en|wn|lt|ne|ght|ung|ken|ten)\\b", min: 2 },
          { id: "perfect-passive", label: "the present perfect passive: has/have been + past participle", pattern: "\\b(has|have)\\s+been\\s+\\w+(ed|en|wn|lt|ne|ght|ung)\\b" },
          { id: "impersonal", label: "it is said / believed / thought… that", pattern: "\\b(it is|it's|is|are)\\s+(said|believed|thought|reported|expected|known)\\b" },
        ],
        model: "MUSEUM PAINTING FOUND IN TAXI\n\nA valuable painting which was stolen from the City Museum last week has been found in the back of a taxi. The picture, a small portrait from the 17th century, was taken from the museum on Tuesday night while the building was being repaired.\n\nOn Sunday it was noticed by a taxi driver, who called the police immediately. Two men were arrested later that day. It is believed that they had planned to sell the painting abroad.\n\nThe portrait has been returned to the museum, and it will be shown to the public again next month. The driver has been offered a reward.",
      },
    ],
  }),
  P.quiz("u06-quiz", [
    qe("form", "How is the passive formed?", "Як утворюється пасив?", ["have + past participle", "be + past participle", "be + -ing", "do + infinitive"], "b"),
    qe("continuous", "Which is the passive of 'They are painting the house'?", "Яка пасивна форма речення 'They are painting the house'?", ["The house is painted.", "The house is being painted.", "The house has been painted.", "The house was being painted."], "b"),
    qe("agent", "When do we usually leave out 'by + agent'?", "Коли зазвичай опускаємо 'by + виконавець'?", ["When the agent is unknown, obvious or unimportant", "Always in the past", "Only with modal verbs", "Never"], "a"),
    qe("two-objects", "Which is correct?", "Що правильно?", ["She was given a present.", "She given a present.", "She was give a present.", "She is gave a present."], "a"),
    qe("said", "Which means 'People say he is a spy'?", "Що означає 'People say he is a spy'?", ["He says to be a spy.", "He is said to be a spy.", "He is saying to be a spy.", "It said he is a spy."], "b"),
  ]),
  P.practice("progress-test-3", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "You ___ smoke in here. It's against the law.", options: ["don't have to", "mustn't", "needn't"], answer: 1 },
          { prompt: "We ___ wear a uniform at my school. We can wear what we like.", options: ["mustn't", "don't have to", "can't"], answer: 1 },
          { prompt: "'Where's Ann?' 'I don't know. She ___ be in the garden.'", options: ["must", "might", "can't"], answer: 1 },
          { prompt: "He ___ have taken the money. He was abroad at the time.", options: ["must", "can't", "should"], answer: 1 },
          { prompt: "You look exhausted. You ___ go to bed.", options: ["should", "may", "can"], answer: 0 },
          { prompt: "My wallet ___! I left it on the bus.", options: ["has stolen", "has been stolen", "was stealing"], answer: 1 },
          { prompt: "The results ___ next Friday.", options: ["will publish", "will be published", "are publishing"], answer: 1 },
          { prompt: "The meeting was called ___ because the boss was ill.", options: ["off", "out", "down"], answer: 0 },
          { prompt: "I ___ swim when I was four.", options: ["could", "was able", "can"], answer: 0 },
          { prompt: "The bridge ___ at the moment, so we'll take the other road.", options: ["is repaired", "is being repaired", "has repaired"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It isn't necessary to book a table.", keyword: "need", before: "You", after: "book a table.", answers: ["don't need to", "do not need to"] },
          { source: "I'm sure she was at home last night.", keyword: "been", before: "She", after: "at home last night.", answers: ["must have been"] },
          { source: "They will open the new library in May.", keyword: "opened", before: "The new library", after: "in May.", answers: ["will be opened"] },
          { source: "It was a mistake not to tell her.", keyword: "should", before: "We", after: "her.", answers: ["should have told"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form (active or passive).",
        layout: "lines",
        text: [
          "The telephone [[was invented::invent]] by Alexander Graham Bell.",
          "You [[mustn't touch|must not touch::must/not/touch]] the paintings.",
          "Our house [[is being painted::paint]] this week, so we're staying with friends.",
          "I [[was able to::be able to]] fix the car myself, so I didn't call a mechanic.",
          "A cure for the disease [[has not been found|hasn't been found::not/find]] yet.",
        ].join("\n"),
      },
    ],
  }),
]);
