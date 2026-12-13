import { planned, qe } from "./shared";

const P = planned("past-forms");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const pastFormsModule = P.module([
  P.lecture("past-simple-continuous"),
  P.practice("irregular-verbs-1", {
    sections: [
      {
        kind: "table",
        instructions: "Complete the table of irregular verbs.",
        columns: ["Infinitive", "Past simple", "Past participle"],
        rows: [
          ["buy", "[[=bought]]", "[[=bought]]"],
          ["begin", "[[began]]", "[[begun]]"],
          ["catch", "[[caught]]", "[[caught]]"],
          ["drive", "[[drove]]", "[[driven]]"],
          ["fall", "[[fell]]", "[[fallen]]"],
          ["feel", "[[felt]]", "[[felt]]"],
          ["forget", "[[forgot]]", "[[forgotten]]"],
          ["leave", "[[left]]", "[[left]]"],
          ["ring", "[[rang]]", "[[rung]]"],
          ["steal", "[[stole]]", "[[stolen]]"],
          ["teach", "[[taught]]", "[[taught]]"],
          ["throw", "[[threw]]", "[[thrown]]"],
        ],
      },
      {
        kind: "dictation",
        instructions: "Listen and write the sentences.",
        items: [
          { text: "We caught the last train home." },
          { text: "She forgot her keys and rang the bell." },
          { text: "Somebody stole my bike while I was shopping." },
        ],
      },
    ],
  }),
  P.practice("past-simple-or-continuous", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the past simple or the past continuous.",
        layout: "text",
        text: "It [[=was raining]] (rain) heavily when I [[left::leave]] the office. While I [[was walking::walk]] to the station, a car [[drove::drive]] through a huge puddle and [[soaked::soak]] me. People at the bus stop [[were laughing::laugh]], but an old man [[offered::offer]] me his umbrella. As we [[were chatting::chat]], I [[realised|realized::realise]] that he [[was::be]] my new boss!",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "What ___ at nine o'clock last night? I called but you didn't answer.", options: ["did you do", "were you doing", "had you done"], answer: 1 },
          { prompt: "I ___ my phone while I was running for the bus.", options: ["dropped", "was dropping", "had dropping"], answer: 0 },
          { prompt: "First she opened the letter, then she ___ it.", options: ["was reading", "read", "had read"], answer: 1 },
          { prompt: "When the lights went out, we ___ dinner.", options: ["had", "were having", "have had"], answer: 1 },
          { prompt: "Mozart ___ more than 600 pieces of music.", options: ["was writing", "wrote", "has written"], answer: 1 },
          { prompt: "While Dad was washing up, the children ___ TV.", options: ["watched", "were watching", "had watched"], answer: 1 },
        ],
      },
    ],
  }),
  P.lecture("used-to"),
  P.practice("used-to-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "Life fifty years ago. Write sentences with used to or didn't use to.",
        example: "people / write letters → People used to write letters.",
        items: [
          { prompt: "people / not / have mobile phones", answers: ["People didn't use to have mobile phones", "People did not use to have mobile phones"] },
          { prompt: "children / play in the street", answers: ["Children used to play in the street"] },
          { prompt: "families / watch one TV together", answers: ["Families used to watch one TV together"] },
          { prompt: "most people / not / travel abroad", answers: ["Most people didn't use to travel abroad", "Most people did not use to travel abroad"] },
          { prompt: "you / need / a map to find your way?", answers: ["Did you use to need a map to find your way", "Did people use to need a map to find their way"] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "I [[*used to/am used to]] live in a village, but now I live in Leeds.",
          "Don't worry about me. I'm used to [[work/*working]] at night.",
          "It took her months to [[*get used to/use to]] the cold weather.",
          "When we were kids, Grandma [[*would/was used to]] tell us stories every evening.",
          "He [[*didn't use to/didn't used to]] like vegetables.",
          "I'll never [[*get used to/used to]] driving on the left!",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("past-perfect"),
  P.practice("past-perfect-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the past simple, past perfect or past perfect continuous.",
        layout: "lines",
        text: [
          "When we arrived at the cinema, the film [[had already started::already/start]].",
          "She was exhausted because she [[had been working::work]] all day.",
          "I [[didn't recognise|didn't recognize|did not recognise::not/recognise]] him at first because he [[had grown::grow]] a beard.",
          "By the time the police came, the thieves [[had escaped::escape]].",
          "They [[had been waiting::wait]] for two hours when the bus finally [[came::come]].",
          "It was the first time I [[had seen::see]] the sea.",
        ].join("\n"),
      },
      {
        kind: "rewrite",
        instructions: "Join the two sentences with the word in brackets. Use the past perfect for the earlier action.",
        items: [
          { source: "She finished her homework. Then she went out. (after)", lead: "After she ___, she went out.", answers: ["had finished her homework"] },
          { source: "I locked the door. Then I realised the keys were inside. (when)", lead: "When I ___, I realised the keys were inside.", answers: ["had locked the door"] },
          { source: "The guests left. Then we started cleaning. (once)", lead: "Once the guests ___, we started cleaning.", answers: ["had left"] },
          { source: "He didn't sleep for two days. He was exhausted. (because)", lead: "He was exhausted because he ___.", answers: ["hadn't slept for two days", "had not slept for two days"] },
        ],
      },
    ],
  }),
  P.practice("past-forms-review", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct past form.",
        layout: "text",
        text: "Last summer Nina [[decided::decide]] to climb Mount Snowdon. She [[had never climbed::never/climb]] a mountain before, so she [[had been training|trained::train]] for weeks. On the big day, the sun [[was shining::shine]] when she [[set::set]] off. But while she [[was crossing::cross]] a narrow path, thick fog [[came::come]] down. Luckily, she [[had brought::bring]] a map and a torch, and she [[reached::reach]] the top two hours later.",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "My grandfather ___ smoke, but he gave up years ago.", options: ["used to", "was used to", "would to"], answer: 0 },
          { prompt: "I couldn't get in because I ___ my key.", options: ["lost", "had lost", "was losing"], answer: 1 },
          { prompt: "They ___ for an hour when the storm started.", options: ["were walking", "had been walking", "walked"], answer: 1 },
          { prompt: "As soon as I got home, I ___ a bath.", options: ["had", "was having", "had had"], answer: 0 },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I was knowing the answer immediately.", answers: ["I knew the answer immediately."] },
          { sentence: "When I arrived, everybody has gone home.", answers: ["When I arrived, everybody had gone home."] },
          { sentence: "Did you use to play the piano?" },
          { sentence: "She is used to get up early.", answers: ["She is used to getting up early.", "She's used to getting up early."] },
          { sentence: "We have seen him yesterday.", answers: ["We saw him yesterday."] },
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
          "Many children are afraid [[of]] the dark.",
          "My sister is very good [[at]] maths.",
          "Are you interested [[in]] modern art?",
          "I'm tired [[of]] eating pasta every day.",
          "She was very kind [[to]] me when I was ill.",
          "We were all surprised [[at|by]] the news.",
          "He's famous [[for]] his funny videos.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "I'm really bad [[*at/in]] remembering names.",
          "This town is full [[with/*of]] tourists in summer.",
          "Are you worried [[*about/for]] the exam?",
          "She's keen [[*on/at]] photography.",
          "Your answer is similar [[with/*to]] mine.",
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
          { left: "bring about", right: "cause something to happen" },
          { left: "bring back", right: "return something; make you remember" },
          { left: "bring up", right: "raise a child; mention a subject" },
          { left: "bring out", right: "produce or publish something new" },
          { left: "bring down", right: "make something fall or become lower" },
        ],
        extra: ["arrive late"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "She was brought [[up]] by her grandparents on a farm.",
          "This song brings [[back]] happy memories.",
          "The company is bringing [[out]] a new phone in May.",
          "The new law brought [[about]] many changes.",
          "The government has promised to bring [[down]] prices.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u02-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I don't smoke any more.", keyword: "used", before: "I", after: "smoke.", answers: ["used to"] },
          { source: "Working nights isn't strange for me now.", keyword: "used", before: "I'm", after: "nights.", answers: ["used to working"] },
          { source: "We hadn't been to Rome before that trip.", keyword: "first", before: "That trip was the", after: "been to Rome.", answers: ["first time we had", "first time we'd"] },
          { source: "She left before I arrived.", keyword: "already", before: "When I arrived, she", after: ".", answers: ["had already left"] },
          { source: "The last time I saw him was ten years ago.", keyword: "for", before: "I haven't", after: "ten years.", answers: ["seen him for"] },
        ],
      },
    ],
  }),
  P.practice("u02-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Your friend asks about your weekend. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "How was your weekend? Did you go anywhere?" },
          { role: 1, cue: "(yes / go / to the coast)", answers: ["Yes, I went to the coast", "Yes, we went to the coast"] },
          { role: 0, text: "Lovely! What was the weather like?" },
          { role: 1, cue: "(sun / shine / when we arrive)", answers: ["The sun was shining when we arrived", "The sun was shining when I arrived"] },
          { role: 0, text: "Did anything exciting happen?" },
          { role: 1, cue: "(while / we / swim / see / dolphins)", answers: ["While we were swimming, we saw dolphins", "While we were swimming we saw some dolphins", "While we were swimming, we saw some dolphins"] },
          { role: 0, text: "Wow! Had you ever seen dolphins before?" },
          { role: 1, cue: "(no / never / see / them before)", answers: ["No, I had never seen them before", "No, I'd never seen them before"] },
        ],
      },
    ],
  }),
  P.practice("u02-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a short story that begins: 'It was a dark, stormy evening and I was alone at home…'",
        brief: "Set the scene with the past continuous, tell the main events with the past simple, and use the past perfect for something that had happened earlier. Use time words like when, while, as soon as, by the time.\n\nWrite 100–160 words.",
        minWords: 100,
        maxWords: 160,
        checks: [
          { id: "continuous", label: "background: was/were + -ing", pattern: "\\b(was|were)\\s+\\w+ing\\b" },
          { id: "perfect", label: "an earlier action: had + past participle", pattern: "\\b(had|'d)\\s+(already\\s+|just\\s+|never\\s+)?\\w+(ed|en|wn|lt|ne|ght|un|ung|ft|ld|ost|ept|ent)\\b" },
          { id: "linkers", label: "time linkers: when, while, as soon as, by the time", pattern: "\\b(when|while|as soon as|by the time)\\b", min: 2 },
        ],
        model: "It was a dark, stormy evening and I was alone at home. The wind was howling and rain was beating against the windows. I was reading a book by the fire when suddenly the lights went out.\n\nI found a torch and went into the hall. As soon as I opened the door, I heard a noise upstairs. My heart was pounding. While I was climbing the stairs, something ran past my feet!\n\nI screamed and dropped the torch. Then I heard a familiar 'miaow'. It was my neighbour's cat. Earlier that day I had left the bedroom window open, and the poor animal had come in to escape the storm. By the time the lights came back on, we were both sitting by the fire.",
      },
    ],
  }),
  P.quiz("u02-quiz", [
    qe("interrupted", "Which sentence shows an action interrupted by another?", "Яке речення показує дію, перервану іншою?", ["I cooked and then I ate.", "I was cooking when the phone rang.", "I had cooked before he came.", "I used to cook every day."], "b"),
    qe("used-to-now", "'I used to live in Paris.' Do I live in Paris now?", "'I used to live in Paris.' Чи живу я в Парижі зараз?", ["Yes", "No", "We can't tell", "Only sometimes"], "b"),
    qe("be-used-to", "Which is correct?", "Що правильно?", ["I'm used to work late.", "I'm used to working late.", "I use to working late.", "I used working late."], "b"),
    qe("past-perfect", "'When I got there, the train had left.' Which happened first?", "'When I got there, the train had left.' Що сталося спершу?", ["I got there", "The train left", "Both at the same time", "Neither"], "b"),
    qe("would-state", "Which sentence is NOT correct?", "Яке речення НЕправильне?", ["We would go fishing every Sunday.", "We used to go fishing every Sunday.", "I would have long hair when I was young.", "I used to have long hair when I was young."], "c"),
    qe("finished-time", "Which is correct?", "Що правильно?", ["I have met her last year.", "I met her last year.", "I had met her last year.", "I was meeting her last year."], "b"),
  ]),
  P.practice("progress-test-1", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "Smartphones ___ more powerful every year.", options: ["become", "are becoming", "have become"], answer: 1 },
          { prompt: "Kate ___ to Lisbon last spring.", options: ["has gone", "went", "goes"], answer: 1 },
          { prompt: "I ___ for this company since 2019.", options: ["work", "am working", "have been working"], answer: 2 },
          { prompt: "When I opened the door, the cat ___ out.", options: ["ran", "was running", "had run"], answer: 0 },
          { prompt: "We ___ dinner when the guests arrived, so we invited them to join us.", options: ["had", "were having", "have had"], answer: 1 },
          { prompt: "The shop ___ by the time we got there.", options: ["closed", "was closing", "had closed"], answer: 2 },
          { prompt: "My aunt ___ us presents every Christmas.", options: ["would send", "was sending", "had sent"], answer: 0 },
          { prompt: "'Where's Leo?' 'He ___ to the bank.'", options: ["has been", "has gone", "went"], answer: 1 },
          { prompt: "Thieves broke ___ the house while we were away.", options: ["out", "into", "up"], answer: 1 },
          { prompt: "The bus ___ at 7:40 every morning.", options: ["leaves", "is leaving", "has left"], answer: 0 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I've never read such a sad book.", keyword: "saddest", before: "It's the", after: "read.", answers: ["saddest book I have ever", "saddest book I've ever"] },
          { source: "He started working here in March.", keyword: "since", before: "He has", after: "March.", answers: ["worked here since", "been working here since"] },
          { source: "I didn't have a car when I was a student.", keyword: "use", before: "I", after: "a car when I was a student.", answers: ["didn't use to have", "did not use to have"] },
          { source: "They still haven't fixed the lift.", keyword: "yet", before: "They haven't", after: ".", answers: ["fixed the lift yet"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct tense.",
        layout: "lines",
        text: [
          "Listen! Somebody [[is playing|'s playing::play]] the guitar next door.",
          "We [[have known|'ve known::know]] each other since primary school.",
          "She [[was having::have]] a shower when the doorbell rang.",
          "By the age of twenty, he [[had visited::visit]] thirty countries.",
          "How often [[do you go::you/go]] swimming?",
          "I'm exhausted. I [[have been cleaning|'ve been cleaning::clean]] the house all morning.",
        ].join("\n"),
      },
    ],
  }),
]);
