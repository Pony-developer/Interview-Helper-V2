import { planned, qe } from "./shared";

const C = planned("causative");
const N = planned("nouns-articles");
const R = planned("revision-3");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const causativeModule = C.module([
  C.lecture("causative-form"),
  C.practice("causative-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "Look at Mrs Lee's list of things to get done this week. Say what she is having done.",
        example: "car / service → She's having her car serviced.",
        card: {
          title: "This week",
          bullets: ["hair / cut", "windows / clean", "photos / print", "new kitchen / fit", "eyes / test"],
        },
        items: [
          { prompt: "hair / cut", answers: ["She's having her hair cut", "She is having her hair cut", "Mrs Lee is having her hair cut"] },
          { prompt: "windows / clean", answers: ["She's having her windows cleaned", "She is having her windows cleaned", "She's having the windows cleaned"] },
          { prompt: "photos / print", answers: ["She's having her photos printed", "She is having her photos printed", "She's having the photos printed"] },
          { prompt: "new kitchen / fit", answers: ["She's having a new kitchen fitted", "She is having a new kitchen fitted", "She's having her new kitchen fitted"] },
          { prompt: "eyes / test", answers: ["She's having her eyes tested", "She is having her eyes tested"] },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences with have something done in the same tense.",
        items: [
          { source: "A mechanic repaired my car yesterday.", lead: "I ___ yesterday.", answers: ["had my car repaired"] },
          { source: "Someone is painting our house.", lead: "We ___.", answers: ["are having our house painted", "'re having our house painted"] },
          { source: "A tailor will make her wedding dress.", lead: "She ___.", answers: ["will have her wedding dress made", "'ll have her wedding dress made"] },
          { source: "A photographer has taken our photo.", lead: "We ___.", answers: ["have had our photo taken", "'ve had our photo taken"] },
          { source: "Someone stole his wallet on the train.", lead: "He ___ on the train.", answers: ["had his wallet stolen"] },
        ],
      },
    ],
  }),
  C.practice("causative-review", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the words in the correct order.",
        items: [
          { words: ["We", "had", "the", "roof", "repaired", "last", "month."] },
          { words: ["Are", "you", "going", "to", "have", "your", "teeth", "checked?"] },
          { words: ["I", "got", "my", "brother", "to", "help", "me."] },
          { words: ["She", "had", "the", "mechanic", "check", "the", "brakes."] },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I had cut my hair yesterday.", answers: ["I had my hair cut yesterday."] },
          { sentence: "She is having repaired her watch.", answers: ["She is having her watch repaired.", "She's having her watch repaired."] },
          { sentence: "We get our newspaper delivered every morning." },
          { sentence: "He had his passport steal.", answers: ["He had his passport stolen."] },
          { sentence: "I'll get my sister help me.", answers: ["I'll get my sister to help me.", "I will get my sister to help me.", "I'll have my sister help me."] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "A plumber is going to fix our sink.", keyword: "fixed", before: "We are going to", after: ".", answers: ["have our sink fixed", "get our sink fixed"] },
          { source: "The dentist checked my teeth.", keyword: "had", before: "I", after: ".", answers: ["had my teeth checked"] },
          { source: "I persuaded Tom to lend me his bike.", keyword: "got", before: "I", after: "his bike.", answers: ["got Tom to lend me"] },
          { source: "Somebody broke into their flat last week.", keyword: "had", before: "They", after: "last week.", answers: ["had their flat broken into"] },
        ],
      },
    ],
  }),
  C.lecture("u11-words"),
  C.practice("u11-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "I had my hair cut [[at]] the hairdresser's.",
          "I took my laptop [[for]] repair.",
          "The car is [[in]] the garage for a service.",
          "My jacket is [[at]] the dry cleaner's.",
          "We had the furniture delivered [[by]] van.",
          "She paid [[for]] the repairs [[by]] card.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "I've got an appointment [[*with/to]] the dentist.",
          "I went [[*to/at]] the optician's to have my eyes tested.",
          "The repairs cost a lot. I paid [[*in/by]] cash.",
          "The parcel was sent [[*by/with]] post.",
        ].join("\n"),
      },
    ],
  }),
  C.practice("u11-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "go off", right: "explode; ring (an alarm); become bad (food)" },
          { left: "go on", right: "continue; happen" },
          { left: "go out", right: "stop burning; leave home for fun" },
          { left: "go over", right: "examine or check carefully" },
          { left: "go through", right: "experience something difficult" },
          { left: "go with", right: "match, look good together" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "The milk has gone [[off]]. Don't drink it.",
          "Please go [[on]]. I didn't mean to interrupt.",
          "The fire went [[out]] during the night.",
          "Let's go [[over]] the plan once more.",
          "She went [[through]] a difficult time after the accident.",
          "That tie doesn't go [[with]] your shirt.",
        ].join("\n"),
      },
    ],
  }),
  C.practice("u11-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "A hairdresser cuts my hair every month.", keyword: "have", before: "I", after: "every month.", answers: ["have my hair cut"] },
          { source: "Someone will deliver the sofa on Monday.", keyword: "having", before: "We're", after: "on Monday.", answers: ["having the sofa delivered"] },
          { source: "They stole her bag at the airport.", keyword: "stolen", before: "She", after: "at the airport.", answers: ["had her bag stolen"] },
          { source: "I'll ask the waiter to bring the bill.", keyword: "get", before: "I'll", after: "the bill.", answers: ["get the waiter to bring"] },
        ],
      },
    ],
  }),
  C.practice("u11-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You call a garage about your car. Answer as the customer, using the cues.",
        roles: ["Garage", "You"],
        turns: [
          { role: 0, text: "Good morning, Fast Fix Garage. How can I help?" },
          { role: 1, cue: "(want / have my car serviced)", answers: ["I want to have my car serviced", "I'd like to have my car serviced", "I would like to have my car serviced"] },
          { role: 0, text: "Certainly. Anything else?" },
          { role: 1, cue: "(also / need / have the tyres checked)", answers: ["I also need to have the tyres checked", "I need to have the tyres checked too", "I also need to have my tyres checked"] },
          { role: 0, text: "No problem. Can you bring it on Thursday?" },
          { role: 1, cue: "(yes / when / can / have it done by?)", answers: ["Yes. When can I have it done by", "Yes, when can I have it done by"] },
        ],
      },
    ],
  }),
  C.practice("u11-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "You are moving house next week. Write a plan for your family: what you are going to have done, and by whom.",
        brief: "Use have something done and get something done in different tenses, and get somebody to do something.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "have-done", label: "have + object + past participle", pattern: "\\b(have|has|had|having)\\s+(the|our|my|your|his|her|their|a|an)\\s+(\\w+\\s+){0,2}\\w+(ed|en|wn|lt|ne|ght|ut|ung)\\b", min: 2 },
          { id: "get-done", label: "get + object + past participle", pattern: "\\b(get|got|getting)\\s+(the|our|my|your|his|her|their|a|an)\\s+(\\w+\\s+){0,2}\\w+(ed|en|wn|lt|ne|ght|ut|ung)\\b" },
          { id: "get-sb", label: "get somebody to do something", pattern: "\\b(get|got)\\s+\\w+\\s+to\\s+\\w+" },
        ],
        model: "Moving day plan\n\nOn Monday we're having all our furniture packed by the removal company, and on Tuesday they will take everything to the new flat. Before we move in, we're having the walls painted and the carpets cleaned.\n\nDad is going to get the old washing machine taken away, and we'll have a new one delivered on Wednesday. I'll get my cousin to help me carry the boxes up the stairs.\n\nWe also need to have the locks changed, because the last owners may still have keys. Mum has already had our address changed at the bank. By Friday, I hope we'll have had everything done!",
      },
    ],
  }),
  C.quiz("u11-quiz", [
    qe("meaning", "'I had my car washed.' Who washed the car?", "'I had my car washed.' Хто помив машину?", ["I did", "Someone else did", "Nobody", "The car did"], "b"),
    qe("order", "Which word order is correct?", "Який порядок слів правильний?", ["I'm having cut my hair.", "I'm having my hair cut.", "I'm having my cut hair.", "I'm cutting my hair had."], "b"),
    qe("unpleasant", "'He had his phone stolen' means…", "'He had his phone stolen' означає…", ["He stole a phone.", "He arranged for someone to steal his phone.", "Someone stole his phone (an unpleasant experience).", "He found his phone."], "c"),
    qe("get-to", "Which is correct?", "Що правильно?", ["I got him fix it.", "I got him to fix it.", "I got him fixing it.", "I got to him fix it."], "b"),
  ]),
]);

export const nounsArticlesModule = N.module([
  N.lecture("countable-uncountable"),
  N.practice("countable-practice", {
    sections: [
      {
        kind: "sort",
        instructions: "Are these nouns countable or uncountable?",
        groups: [
          { id: "c", label: "Countable" },
          { id: "u", label: "Uncountable" },
        ],
        items: [
          { text: "advice", group: "u" },
          { text: "suggestion", group: "c" },
          { text: "furniture", group: "u" },
          { text: "chair", group: "c" },
          { text: "information", group: "u" },
          { text: "luggage", group: "u" },
          { text: "suitcase", group: "c" },
          { text: "news", group: "u" },
          { text: "job", group: "c" },
          { text: "work", group: "u" },
          { text: "money", group: "u" },
          { text: "coin", group: "c" },
        ],
      },
      {
        kind: "match",
        instructions: "Match the partitives with the nouns.",
        pairs: [
          { left: "a loaf of", right: "bread" },
          { left: "a bar of", right: "chocolate" },
          { left: "a piece of", right: "advice" },
          { left: "a carton of", right: "milk" },
          { left: "a jar of", right: "honey" },
          { left: "a slice of", right: "cake" },
          { left: "a tube of", right: "toothpaste" },
        ],
      },
    ],
  }),
  N.lecture("compound-agreement"),
  N.practice("agreement-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct verb.",
        layout: "lines",
        text: [
          "The news [[*is/are]] very good today.",
          "The police [[is/*are]] looking for the thief.",
          "Maths [[*is/are]] my favourite subject.",
          "My jeans [[is/*are]] too tight.",
          "Everybody [[*knows/know]] the answer.",
          "Two hours [[*is/are]] a long time to wait.",
          "The people next door [[is/*are]] very friendly.",
          "The scissors [[is/*are]] in the drawer.",
        ].join("\n"),
      },
      {
        kind: "table",
        instructions: "Complete the table of plurals.",
        columns: ["Singular", "Plural"],
        rows: [
          ["child", "[[=children]]"],
          ["woman", "[[women]]"],
          ["foot", "[[feet]]"],
          ["mouse", "[[mice]]"],
          ["knife", "[[knives]]"],
          ["sheep", "[[sheep]]"],
          ["passer-by", "[[passers-by]]"],
          ["mother-in-law", "[[mothers-in-law]]"],
          ["bus stop", "[[bus stops]]"],
          ["tomato", "[[tomatoes]]"],
        ],
      },
    ],
  }),
  N.lecture("articles"),
  N.practice("articles-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Fill in a, an or the. Write 0 (zero) if no article is needed.",
        layout: "text",
        text: "Last summer I went on [[a]] trip to [[0|no article]] Scotland with [[a|my]] friend. We stayed in [[a]] small hotel near [[0|no article]] Loch Ness. [[The]] hotel had [[an]] amazing view of [[the]] lake. Every morning we had [[0|no article]] breakfast on [[the]] terrace. [[The]] owner, who was [[an]] old fisherman, told us stories about [[the]] monster. Of course, we never saw it, but we took lots of [[0|no article]] photos!",
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "She is a best student in the class.", answers: ["She is the best student in the class.", "She's the best student in the class."] },
          { sentence: "I love the music.", answers: ["I love music."] },
          { sentence: "He plays the guitar in a band." },
          { sentence: "We went to the bed at eleven.", answers: ["We went to bed at eleven."] },
          { sentence: "Can you give me an advice?", answers: ["Can you give me some advice?", "Can you give me a piece of advice?", "Can you give me advice?"] },
          { sentence: "The Mount Everest is in the Himalayas.", answers: ["Mount Everest is in the Himalayas."] },
        ],
      },
    ],
  }),
  N.lecture("u12-words"),
  N.practice("u12-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "I usually go to work [[by]] bus.",
          "We walked there [[on]] foot.",
          "She's [[at]] school until four.",
          "I'll see you [[in]] the morning.",
          "He stayed [[in]] bed all day.",
          "My parents are [[at]] work.",
          "They're travelling [[by]] train.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "With or without the? Choose.",
        layout: "lines",
        text: [
          "She went to [[*hospital/the hospital]] after the accident. (as a patient)",
          "I went to [[hospital/*the hospital]] to visit my aunt.",
          "We had [[*lunch/the lunch]] at one.",
          "They go to [[*church/the church]] every Sunday.",
          "I'm so tired. I'm going to [[*bed/the bed]].",
          "Don't sit on [[bed/*the bed]] in your shoes!",
        ].join("\n"),
      },
    ],
  }),
  N.practice("u12-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "keep up (with)", right: "move or learn at the same speed" },
          { left: "keep on", right: "continue" },
          { left: "keep away (from)", right: "stay at a distance" },
          { left: "keep off", right: "not walk on; avoid (a subject)" },
          { left: "keep out", right: "not enter; stop from entering" },
        ],
        extra: ["keep a diary"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "Slow down! I can't keep [[up]] with you.",
          "Keep [[on]] trying. You'll do it in the end.",
          "Keep [[away]] from the edge of the cliff.",
          "Please keep [[off]] the grass.",
          "Danger! Keep [[out]]!",
        ].join("\n"),
      },
    ],
  }),
  N.practice("u12-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "She gave me some useful advice.", keyword: "piece", before: "She gave me", after: "advice.", answers: ["a useful piece of", "a piece of useful"] },
          { source: "I don't have much information about it.", keyword: "little", before: "I have", after: "about it.", answers: ["little information", "very little information"] },
          { source: "We travelled there in our car.", keyword: "by", before: "We went there", after: ".", answers: ["by car"] },
          { source: "Everyone in the team is happy.", keyword: "all", before: "The players", after: "happy.", answers: ["are all"] },
        ],
      },
    ],
  }),
  N.practice("u12-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You're shopping for a picnic with a friend. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "What do we need for the picnic?" },
          { role: 1, cue: "(a loaf of bread / some cheese)", answers: ["We need a loaf of bread and some cheese", "A loaf of bread and some cheese"] },
          { role: 0, text: "How much fruit should we buy?" },
          { role: 1, cue: "(not much / a few apples)", answers: ["Not much, just a few apples", "Not much. A few apples", "Not much, a few apples"] },
          { role: 0, text: "Have we got anything to drink?" },
          { role: 1, cue: "(two cartons of juice / in the fridge)", answers: ["There are two cartons of juice in the fridge", "We've got two cartons of juice in the fridge"] },
        ],
      },
    ],
  }),
  N.practice("u12-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a recipe for a simple dish you like.",
        brief: "List the ingredients with quantities, then give the steps. Use countable and uncountable nouns, partitives and articles correctly.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "partitive", label: "a partitive: a cup of, a slice of, a pinch of…", pattern: "\\b(a|an|two|three|four|some)\\s+(cup|cups|slice|slices|pinch|spoonful|tablespoon|tablespoons|teaspoon|piece|pieces|bar|carton|jar|loaf|tin|can|bottle|glass|clove|cloves)\\s+of\\b" },
          { id: "quantity", label: "some / any / a little / a few / much / many", pattern: "\\b(some|any|a little|a few|much|many|plenty of|a lot of)\\b", min: 2 },
          { id: "the", label: "the for something already mentioned", pattern: "\\bthe\\s+\\w+", min: 3 },
        ],
        model: "Easy tomato pasta (for two)\n\nYou need: 200 grams of pasta, a tin of tomatoes, an onion, two cloves of garlic, a little olive oil, a pinch of salt and some fresh basil.\n\nFirst, boil a large pan of water and cook the pasta for about ten minutes. Meanwhile, chop the onion and the garlic. Heat a little oil in a frying pan and fry the onion until it is soft. Add the garlic and the tomatoes, and cook for five minutes. Add some salt and a few basil leaves.\n\nWhen the pasta is ready, drain it and mix it with the sauce. Serve it with a slice of bread and some grated cheese. Enjoy!",
      },
    ],
  }),
  N.quiz("u12-quiz", [
    qe("uncountable", "Which noun is uncountable?", "Який іменник незлічуваний?", ["suitcase", "luggage", "bag", "ticket"], "b"),
    qe("advice", "Which is correct?", "Що правильно?", ["She gave me an advice.", "She gave me some advices.", "She gave me some advice.", "She gave me a advices."], "c"),
    qe("news", "Which is correct?", "Що правильно?", ["The news are bad.", "The news is bad.", "A news is bad.", "The news were bad ones."], "b"),
    qe("article-unique", "Which needs 'the'?", "Що потребує 'the'?", ["___ Mount Everest", "___ Pacific Ocean", "___ Lake Geneva", "___ France"], "b"),
    qe("general", "Which sentence talks about music in general?", "Яке речення про музику загалом?", ["I like the music.", "I like music.", "I like a music.", "I like musics."], "b"),
    qe("bed", "'He's in ___ bed.' (sleeping)", "'He's in ___ bed.' (спить)", ["a", "the", "no article", "an"], "c"),
  ]),
  N.practice("progress-test-6", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "I'm going to have my eyes ___ tomorrow.", options: ["test", "tested", "testing"], answer: 1 },
          { prompt: "She ___ her flat burgled last year.", options: ["had", "got to", "was"], answer: 0 },
          { prompt: "I'll get Tom ___ the tickets.", options: ["book", "to book", "booked"], answer: 1 },
          { prompt: "Can you give me some ___?", options: ["informations", "information", "information pieces"], answer: 1 },
          { prompt: "The police ___ arrested two men.", options: ["has", "have", "is"], answer: 1 },
          { prompt: "She plays ___ violin beautifully.", options: ["a", "the", "–"], answer: 1 },
          { prompt: "We had ___ dinner at a lovely restaurant.", options: ["a", "the", "–"], answer: 2 },
          { prompt: "Physics ___ difficult for me.", options: ["is", "are", "were"], answer: 0 },
          { prompt: "Is the milk OK? I think it's gone ___.", options: ["out", "off", "on"], answer: 1 },
          { prompt: "Keep ___ the grass, please.", options: ["off", "up", "on"], answer: 0 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "A builder is repairing our roof.", keyword: "having", before: "We", after: ".", answers: ["are having our roof repaired", "'re having our roof repaired"] },
          { source: "I persuaded my dad to drive me there.", keyword: "got", before: "I", after: "me there.", answers: ["got my dad to drive"] },
          { source: "Can you give me some information?", keyword: "piece", before: "Can you give me", after: "information?", answers: ["a piece of"] },
          { source: "Everyone in the class passed the test.", keyword: "all", before: "The students", after: "the test.", answers: ["all passed"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "I need to have my passport [[renewed::renew]].",
          "Two kilos of apples [[is::be]] enough for the pie.",
          "Could I have [[a]] glass of water, please?",
          "[[The]] Nile is the longest river in Africa.",
          "Where did you have your photos [[printed::print]]?",
        ].join("\n"),
      },
    ],
  }),
]);

export const revision3Module = R.module([
  R.practice("revision-3-grammar", {
    sections: [
      {
        kind: "cloze",
        instructions: "Complete the text with one word or the correct form of the verb in brackets.",
        layout: "text",
        text: "Last week I had [[my|the]] bike stolen outside the library. The police officer [[who|that]] took my statement asked me [[where]] I had left it and [[whether|if]] I had locked it. I told her that I [[had locked::lock]] it to a post, but the thieves [[had cut::cut]] the chain. She said they [[would::will]] call me if they found it. In the end, a man [[whose]] son had found the bike in the park brought it back. I'm going to have a better lock [[fitted::fit]] tomorrow!",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "She asked me ___ I could swim.", options: ["that", "if", "what"], answer: 1 },
          { prompt: "The hotel ___ we stayed was lovely.", options: ["which", "where", "when"], answer: 1 },
          { prompt: "I've got ___ good news for you!", options: ["a", "some", "many"], answer: 1 },
          { prompt: "He told me ___ worry.", options: ["not", "don't", "not to"], answer: 2 },
          { prompt: "We're having the kitchen ___.", options: ["paint", "painted", "painting"], answer: 1 },
          { prompt: "My brother, ___ works in Dubai, is visiting us.", options: ["that", "who", "which"], answer: 1 },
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
          "I don't really get [[on]] with my new flatmate.",
          "Never give [[up]]! You can do it.",
          "The bomb went [[off]] at midnight.",
          "The children couldn't keep [[up]] with their father.",
          "He apologised [[for]] being rude.",
          "She accused him [[of]] cheating.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "get over", right: "recover from" },
          { left: "give away", right: "reveal a secret" },
          { left: "go through", right: "experience something hard" },
          { left: "keep out", right: "not enter" },
          { left: "get by", right: "manage with little money" },
          { left: "give off", right: "send out a smell or heat" },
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
          { source: "'Where are you going?' she asked me.", keyword: "where", before: "She asked me", after: "going.", answers: ["where I was"] },
          { source: "I met a girl. Her father is a judge.", keyword: "whose", before: "I met a girl", after: "a judge.", answers: ["whose father is"] },
          { source: "A mechanic serviced my car last week.", keyword: "had", before: "I", after: "last week.", answers: ["had my car serviced"] },
          { source: "'Let's take a taxi,' said Ann.", keyword: "suggested", before: "Ann", after: "a taxi.", answers: ["suggested taking"] },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences as instructed in brackets.",
        items: [
          { source: "'I'm working late tonight,' Dad said. (reported speech)", lead: "Dad said that ___.", answers: ["he was working late that night"] },
          { source: "The woman lives next door. She is a pilot. (relative clause)", lead: "The woman ___ is a pilot.", answers: ["who lives next door", "that lives next door"] },
          { source: "Someone cleans our windows every month. (have something done)", lead: "We ___ every month.", answers: ["have our windows cleaned"] },
          { source: "'Do you want some tea?' he asked me. (reported question)", lead: "He asked me ___.", answers: ["if I wanted some tea", "whether I wanted some tea"] },
        ],
      },
    ],
  }),
  R.quiz("revision-3-quiz", [
    qe("relative", "Which is correct?", "Що правильно?", ["The man which helped me was kind.", "The man who helped me was kind.", "The man whose helped me was kind.", "The man where helped me was kind."], "b"),
    qe("reported", "'I can drive.' → He said he ___ drive.", "'I can drive.' → He said he ___ drive.", ["can", "could", "can to", "is able"], "b"),
    qe("causative", "'I'm having my nails done.' Who is doing the nails?", "'I'm having my nails done.' Хто робить манікюр?", ["Me", "Someone else", "Nobody", "My nails"], "b"),
    qe("countable", "Which is correct?", "Що правильно?", ["How many money have you got?", "How much money have you got?", "How much moneys have you got?", "How many moneys have you got?"], "b"),
    qe("article", "Which is correct?", "Що правильно?", ["She's an honest woman.", "She's a honest woman.", "She's the honest woman in general.", "She's honest a woman."], "a"),
  ]),
]);
