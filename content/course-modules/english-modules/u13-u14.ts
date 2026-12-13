import { planned, qe } from "./shared";

const A = planned("adjectives-adverbs");
const Q = planned("pronouns-quantifiers");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const adjectivesAdverbsModule = A.module([
  A.lecture("adjective-order"),
  A.practice("adjective-order-practice", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the adjectives in the correct order.",
        items: [
          { words: ["a", "lovely", "old", "wooden", "table"] },
          { words: ["a", "small", "round", "black", "bag"] },
          { words: ["an", "expensive", "Italian", "leather", "jacket"] },
          { words: ["a", "beautiful", "long", "silk", "dress"] },
          { words: ["two", "big", "brown", "German", "dogs"] },
        ],
      },
      {
        kind: "sort",
        instructions: "Which type of adjective is each word?",
        groups: [
          { id: "opinion", label: "Opinion" },
          { id: "size", label: "Size / age / shape" },
          { id: "colour", label: "Colour" },
          { id: "origin", label: "Origin" },
          { id: "material", label: "Material" },
        ],
        items: [
          { text: "ugly", group: "opinion" },
          { text: "tiny", group: "size" },
          { text: "ancient", group: "size" },
          { text: "purple", group: "colour" },
          { text: "Japanese", group: "origin" },
          { text: "cotton", group: "material" },
          { text: "comfortable", group: "opinion" },
          { text: "plastic", group: "material" },
          { text: "Mexican", group: "origin" },
          { text: "grey", group: "colour" },
        ],
      },
    ],
  }),
  A.lecture("adverbs"),
  A.practice("adverbs-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the adjective or the adverb.",
        layout: "lines",
        text: [
          "She speaks English [[perfect/*perfectly]].",
          "The soup smells [[*delicious/deliciously]].",
          "He worked very [[*hard/hardly]] all day.",
          "I can [[hard/*hardly]] hear you. Speak up!",
          "Have you seen any good films [[late/*lately]]?",
          "She drives too [[*fast/fastly]].",
          "You look [[*tired/tiredly]]. Sit down.",
          "He plays the piano very [[good/*well]].",
        ].join("\n"),
      },
      {
        kind: "insert-word",
        instructions: "Put the adverb in brackets in the correct place.",
        items: [
          { sentence: "She closed the door.", word: "quietly", positions: [1, 4] },
          { sentence: "I have finished my work.", word: "almost", positions: [2] },
          { sentence: "We go to the beach in summer.", word: "often", positions: [1] },
          { sentence: "He has forgotten my birthday.", word: "completely", positions: [2] },
          { sentence: "They were tired after the trip.", word: "extremely", positions: [2] },
        ],
      },
    ],
  }),
  A.lecture("comparisons"),
  A.practice("comparisons-practice", {
    sections: [
      {
        kind: "table",
        instructions: "Complete the table.",
        columns: ["Adjective / adverb", "Comparative", "Superlative"],
        rows: [
          ["tall", "[[=taller]]", "[[=the tallest]]"],
          ["big", "[[bigger]]", "[[the biggest]]"],
          ["happy", "[[happier]]", "[[the happiest]]"],
          ["expensive", "[[more expensive]]", "[[the most expensive]]"],
          ["good", "[[better]]", "[[the best]]"],
          ["bad", "[[worse]]", "[[the worst]]"],
          ["far", "[[farther|further]]", "[[the farthest|the furthest]]"],
          ["little", "[[less]]", "[[the least]]"],
          ["carefully", "[[more carefully]]", "[[the most carefully]]"],
        ],
      },
      {
        kind: "prompts",
        instructions: "Compare the three phones. Write one sentence for each prompt.",
        example: "The Nova is cheaper than the Orbit.",
        card: {
          title: "Phones",
          columns: ["", "Nova", "Orbit", "Zen"],
          rows: [
            ["price", "£300", "£450", "£300"],
            ["weight", "180 g", "160 g", "200 g"],
            ["battery", "2 days", "1 day", "3 days"],
          ],
        },
        items: [
          { prompt: "Orbit / expensive (superlative)", answers: ["The Orbit is the most expensive", "The Orbit is the most expensive phone", "The Orbit is the most expensive of the three"] },
          { prompt: "Nova / cheap / Zen (as…as)", answers: ["The Nova is as cheap as the Zen"] },
          { prompt: "Orbit / light (superlative)", answers: ["The Orbit is the lightest", "The Orbit is the lightest phone", "The Orbit is the lightest of the three"] },
          { prompt: "Zen / battery / last / long / Nova (comparative)", answers: ["The Zen's battery lasts longer than the Nova's", "The Zen's battery lasts longer than the Nova's battery", "The battery of the Zen lasts longer than the Nova's"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "My brother is taller than me.", keyword: "as", before: "I'm not", after: "my brother.", answers: ["as tall as"] },
          { source: "I've never seen a funnier film.", keyword: "funniest", before: "It's", after: "I've ever seen.", answers: ["the funniest film"] },
          { source: "As you practise more, you get better.", keyword: "the", before: "The more you practise,", after: "you get.", answers: ["the better"] },
          { source: "This test is much easier than the last one.", keyword: "difficult", before: "This test is", after: "the last one.", answers: ["much less difficult than", "far less difficult than", "less difficult than"] },
        ],
      },
    ],
  }),
  A.lecture("u13-words"),
  A.practice("u13-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "Your bag is similar [[to]] mine.",
          "This film is very different [[from]] the book.",
          "Is this phone superior [[to]] the old model?",
          "She's very good [[at]] tennis.",
          "London is famous [[for]] its museums.",
          "This town is full [[of]] history.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "He's taller [[*than/as]] his father.",
          "She's the best player [[*in/of]] the team.",
          "My answer is the same [[*as/than]] yours.",
          "Your phone is different [[*from/than]] mine.",
        ].join("\n"),
      },
    ],
  }),
  A.practice("u13-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "look after", right: "take care of" },
          { left: "look forward to", right: "wait for something with pleasure" },
          { left: "look up", right: "search for information (in a dictionary, online)" },
          { left: "look into", right: "investigate" },
          { left: "look up to", right: "admire and respect" },
          { left: "look down on", right: "think you are better than someone" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "Can you look [[after]] my cat while I'm away?",
          "I'm really looking [[forward to]] the holidays.",
          "If you don't know a word, look it [[up]].",
          "The police are looking [[into]] the robbery.",
          "Children often look [[up to]] their older brothers and sisters.",
          "She looks [[down on]] people who don't have money.",
        ].join("\n"),
      },
    ],
  }),
  A.practice("u13-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Ann is a careful driver.", keyword: "carefully", before: "Ann", after: ".", answers: ["drives carefully"] },
          { source: "Nobody in the class is as clever as Tom.", keyword: "cleverest", before: "Tom is", after: "in the class.", answers: ["the cleverest student", "the cleverest person", "the cleverest boy", "the cleverest"] },
          { source: "The train is faster than the bus.", keyword: "slower", before: "The bus", after: "the train.", answers: ["is slower than"] },
          { source: "She sings beautifully.", keyword: "singer", before: "She is", after: ".", answers: ["a beautiful singer"] },
        ],
      },
    ],
  }),
  A.practice("u13-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You and a friend choose a hotel. Compare them as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Which hotel do you prefer, the Sea View or the Park?" },
          { role: 1, cue: "(Sea View / cheaper / Park)", answers: ["The Sea View is cheaper than the Park", "The Sea View is cheaper"] },
          { role: 0, text: "But the Park is closer to the centre, isn't it?" },
          { role: 1, cue: "(yes / but / not as quiet as / Sea View)", answers: ["Yes, but it isn't as quiet as the Sea View", "Yes, but it's not as quiet as the Sea View", "Yes, but it is not as quiet as the Sea View"] },
          { role: 0, text: "And the reviews?" },
          { role: 1, cue: "(Sea View / best reviews / in town)", answers: ["The Sea View has the best reviews in town"] },
        ],
      },
    ],
  }),
  A.practice("u13-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a review comparing two cafés, restaurants or shops in your town.",
        brief: "Describe each place with adjectives in the right order, say how the service is done (adverbs), compare them, and say which is the best.\n\nWrite 100–160 words.",
        minWords: 100,
        maxWords: 160,
        checks: [
          { id: "comparative", label: "a comparative: -er than / more … than / less … than", pattern: "\\b(\\w+er|more\\s+\\w+|less\\s+\\w+)\\s+than\\b" },
          { id: "superlative", label: "a superlative: the -est / the most …", pattern: "\\bthe\\s+(\\w+est|most\\s+\\w+|best|worst)\\b" },
          { id: "as-as", label: "as … as / not as … as", pattern: "\\bas\\s+\\w+\\s+as\\b" },
          { id: "adverbs", label: "adverbs of manner (-ly)", pattern: "\\b\\w{3,}ly\\b", min: 2 },
        ],
        model: "Two cafés on Market Street\n\nThe Blue Door is a cosy little Italian café with lovely old wooden tables. The coffee is excellent, and the staff serve customers quickly and politely. However, it is quite small, so it gets crowded at lunchtime.\n\nBean There, across the road, is bigger and more modern than the Blue Door. It has comfortable leather sofas and a large garden. Unfortunately, the coffee isn't as good as at the Blue Door, and the service is slower, especially at weekends.\n\nBoth cafés are cheaper than the chain coffee shops in the centre. For a quiet chat with a friend, the Blue Door is the best place in town, but if you need space to work, Bean There is the most practical choice.",
      },
    ],
  }),
  A.quiz("u13-quiz", [
    qe("order", "Which order is correct?", "Який порядок правильний?", ["a red big car", "a big red car", "a car big red", "a red car big"], "b"),
    qe("adverb", "Which is correct?", "Що правильно?", ["She sings beautiful.", "She sings beautifully.", "She beautiful sings.", "She sings beautifuly."], "b"),
    qe("hardly", "'I hardly know him' means…", "'I hardly know him' означає…", ["I know him very well.", "I know him a little / almost not.", "I know him with difficulty.", "I don't want to know him."], "b"),
    qe("comparative", "Which is correct?", "Що правильно?", ["She's more tall than me.", "She's taller than me.", "She's tallest than me.", "She's more taller than me."], "b"),
    qe("the-the", "Which is correct?", "Що правильно?", ["The more you read, the more you learn.", "More you read, more you learn.", "The more you read, more you learn.", "As more you read, as more you learn."], "a"),
  ]),
]);

export const pronounsQuantifiersModule = Q.module([
  Q.lecture("pronouns-possessives"),
  Q.practice("pronouns-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Fill in the correct pronoun or possessive.",
        layout: "lines",
        text: [
          "Is this your umbrella? No, it isn't [[mine]].",
          "They built the house [[themselves]].",
          "Did you enjoy [[yourself|yourselves]] at the party?",
          "Kate and Tom phone [[each other|one another]] every day.",
          "She's a friend of [[mine|ours|his|hers]].",
          "This is my brother's car. = This car is [[my brother's]].",
          "The dog hurt [[its]] paw.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "[[*Its/It's]] tail is very long.",
          "[[Its/*It's]] raining again.",
          "Those books are [[their/*theirs]].",
          "Did you cut [[you/*yourself]]?",
          "I usually go to work by [[*myself/me]].",
          "The [[girl's/*girls']] bags were all on the floor. (many girls)",
        ].join("\n"),
      },
    ],
  }),
  Q.lecture("demonstratives-quantifiers"),
  Q.practice("quantifiers-practice", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        text: [
          "How [[much]] sugar do you take?",
          "There were too [[many]] people at the concert.",
          "I've got [[a few]] friends in London, so I'm not lonely there.",
          "There's [[a little]] milk left – enough for one coffee.",
          "Very [[few]] students passed. Most failed.",
          "There's [[little]] hope of finding them now.",
          "Is there [[any]] bread left?",
          "I'd like [[some]] water, please.",
        ].join("\n"),
      },
      {
        kind: "sort",
        instructions: "Which nouns can follow each word?",
        groups: [
          { id: "count", label: "many / a few / fewer + plural nouns" },
          { id: "uncount", label: "much / a little / less + uncountable nouns" },
        ],
        items: [
          { text: "money", group: "uncount" },
          { text: "coins", group: "count" },
          { text: "time", group: "uncount" },
          { text: "minutes", group: "count" },
          { text: "advice", group: "uncount" },
          { text: "ideas", group: "count" },
          { text: "traffic", group: "uncount" },
          { text: "cars", group: "count" },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "Neither of my brothers like football.", answers: ["Neither of my brothers likes football."] },
          { sentence: "Every students has a locker.", answers: ["Every student has a locker."] },
          { sentence: "Both of them are doctors." },
          { sentence: "There isn't some coffee left.", answers: ["There isn't any coffee left.", "There is no coffee left.", "There's no coffee left."] },
          { sentence: "None of the food were fresh.", answers: ["None of the food was fresh."] },
        ],
      },
    ],
  }),
  Q.lecture("u14-words"),
  Q.practice("u14-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "A large number [[of]] people came to the meeting.",
          "We've got plenty [[of]] time. Don't rush.",
          "[[None]] of my friends could come.",
          "[[Most]] of the students passed the exam.",
          "I spent a great deal [[of]] money on that car.",
          "[[Each]] of the children got a present.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct word.",
        layout: "lines",
        text: [
          "A number of tourists [[*have/has]] complained.",
          "The number of tourists [[have/*has]] increased.",
          "[[*Most/Most of]] people like music.",
          "[[Most/*Most of]] my friends live nearby.",
        ].join("\n"),
      },
    ],
  }),
  Q.practice("u14-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "make up", right: "invent (a story); become friends again" },
          { left: "make out", right: "manage to see, hear or understand" },
          { left: "make up for", right: "compensate for" },
          { left: "make for", right: "move towards" },
          { left: "make off (with)", right: "run away (with something stolen)" },
        ],
        extra: ["prepare a meal"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "He made [[up]] an excuse for being late.",
          "After the argument, they kissed and made [[up]].",
          "I couldn't make [[out]] what he was saying.",
          "I'll buy you dinner to make [[up for]] forgetting your birthday.",
          "When the rain started, we made [[for]] the nearest café.",
          "The thieves made [[off]] with the jewels.",
        ].join("\n"),
      },
    ],
  }),
  Q.practice("u14-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "This book belongs to me.", keyword: "mine", before: "This book", after: ".", answers: ["is mine"] },
          { source: "I don't have much free time.", keyword: "little", before: "I have", after: "free time.", answers: ["very little", "only a little", "quite little"] },
          { source: "Tom and Sam didn't come.", keyword: "neither", before: "", after: "came.", answers: ["Neither Tom nor Sam", "Neither of them"] },
          { source: "All the students have a laptop.", keyword: "every", before: "", after: "has a laptop.", answers: ["Every student"] },
          { source: "She did the work without help.", keyword: "herself", before: "She did the work", after: ".", answers: ["by herself", "all by herself"] },
        ],
      },
    ],
  }),
  Q.practice("u14-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "A visitor asks about your town. Answer as B, using quantifiers and the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Are there many things to do in your town?" },
          { role: 1, cue: "(yes / a lot of / museums and parks)", answers: ["Yes, there are a lot of museums and parks", "Yes, there are lots of museums and parks"] },
          { role: 0, text: "Is there much traffic?" },
          { role: 1, cue: "(not much / most people / cycle)", answers: ["Not much. Most people cycle", "Not much, most people cycle", "There isn't much. Most people cycle"] },
          { role: 0, text: "And are the restaurants expensive?" },
          { role: 1, cue: "(a few / expensive / but most / cheap)", answers: ["A few are expensive, but most are cheap", "A few of them are expensive, but most are cheap"] },
        ],
      },
    ],
  }),
  Q.practice("u14-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Your class did a survey: 'How do students spend their free time?' Write a short report of the results.",
        brief: "Use quantifiers and pronouns to report the numbers: most of, a few, none of, all, both, neither, each, a large number of.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "of", label: "quantifier + of: most of, some of, none of, all of…", pattern: "\\b(most|some|none|all|many|few|each|both|neither|several)\\s+of\\b", min: 2 },
          { id: "few-little", label: "a few / few / a little / little", pattern: "\\b(a few|few|a little|little)\\b" },
          { id: "number", label: "a number of / a lot of / plenty of", pattern: "\\b(a (large |small |great )?number of|a lot of|lots of|plenty of)\\b" },
        ],
        model: "Free-time survey: results\n\nWe asked 30 students in our class how they spend their free time.\n\nMost of the students use social media every day, and a large number of them watch films online. Twenty students do some kind of sport, but only a few play in a team. Football is the most popular sport; tennis and basketball come next.\n\nVery few students read books for pleasure, and none of the boys said they enjoyed reading. A lot of students go out with friends at the weekend, and some of them have part-time jobs. Only two students play a musical instrument, and both of them play the guitar.\n\nAll in all, our class spends a lot of time online and very little time reading.",
      },
    ],
  }),
  Q.quiz("u14-quiz", [
    qe("its", "Which is correct?", "Що правильно?", ["The company changed it's name.", "The company changed its name.", "The company changed its' name.", "The company changed it name."], "b"),
    qe("reflexive", "Which is correct?", "Що правильно?", ["We enjoyed us.", "We enjoyed ourselves.", "We enjoyed ourself.", "We enjoyed each others."], "b"),
    qe("few", "'Few people came' means…", "'Few people came' означає…", ["Some people came, enough.", "Not many people came (negative).", "Nobody came.", "Lots of people came."], "b"),
    qe("much-many", "Which is correct?", "Що правильно?", ["How many money?", "How much money?", "How much coins?", "How many water?"], "b"),
    qe("neither", "Which is correct?", "Що правильно?", ["Neither of them are here.", "Neither of them is here.", "Neither of them aren't here.", "Neither them is here."], "b"),
  ]),
  Q.practice("progress-test-7", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "She bought a ___ dress.", options: ["red beautiful silk", "beautiful red silk", "silk red beautiful"], answer: 1 },
          { prompt: "He drives very ___.", options: ["careful", "carefully", "carefulness"], answer: 1 },
          { prompt: "This is ___ day of my life!", options: ["the happiest", "the most happy", "happier"], answer: 0 },
          { prompt: "My car isn't ___ yours.", options: ["as fast than", "as fast as", "so faster as"], answer: 1 },
          { prompt: "I've ___ finished. Give me two more minutes.", options: ["hardly", "nearly", "late"], answer: 1 },
          { prompt: "Is this pen ___?", options: ["your", "yours", "you're"], answer: 1 },
          { prompt: "There are only ___ biscuits left.", options: ["a little", "a few", "much"], answer: 1 },
          { prompt: "___ of my parents like jazz. They both hate it.", options: ["Either", "Neither", "None"], answer: 1 },
          { prompt: "Can you look ___ the baby while I'm out?", options: ["after", "for", "into"], answer: 0 },
          { prompt: "The thieves made ___ with £5,000.", options: ["up", "off", "out"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Paul is a better cook than me.", keyword: "well", before: "I don't cook", after: "Paul.", answers: ["as well as"] },
          { source: "I've never stayed in a more comfortable hotel.", keyword: "most", before: "It's the", after: "I've ever stayed in.", answers: ["most comfortable hotel"] },
          { source: "Both my sisters are married.", keyword: "of", before: "", after: "my sisters are married.", answers: ["Both of"] },
          { source: "There isn't much milk in the fridge.", keyword: "little", before: "There's", after: "in the fridge.", answers: ["very little milk", "little milk", "only a little milk"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "She is the [[most intelligent::intelligent]] person I know.",
          "He answered the question [[correctly::correct]].",
          "We taught [[ourselves::we]] to cook during the lockdown.",
          "The [[more::much]] you sleep, the better you feel.",
          "[[Each|Every]] room has its own bathroom.",
        ].join("\n"),
      },
    ],
  }),
]);
