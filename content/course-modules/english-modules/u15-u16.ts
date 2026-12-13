import { planned, qe } from "./shared";

const Qs = planned("questions");
const Pr = planned("prepositions-linking");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const questionsModule = Qs.module([
  Qs.lecture("question-forms"),
  Qs.practice("question-forms-practice", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the words in the correct order to make questions.",
        items: [
          { words: ["Where", "did", "you", "spend", "your", "holiday?"] },
          { words: ["How", "long", "have", "you", "been", "learning", "English?"] },
          { words: ["Doesn't", "she", "like", "chocolate?"] },
          { words: ["What", "are", "you", "looking", "at?"] },
          { words: ["Who", "does", "this", "bag", "belong", "to?"] },
          { words: ["How", "often", "do", "you", "go", "swimming?"] },
        ],
      },
      {
        kind: "prompts",
        instructions: "You're interviewing a famous chef. Write the questions.",
        example: "where / you / grow up → Where did you grow up?",
        items: [
          { prompt: "when / you / start cooking", answers: ["When did you start cooking"] },
          { prompt: "what / your favourite dish / be", answers: ["What is your favourite dish", "What's your favourite dish"] },
          { prompt: "how many restaurants / you / have", answers: ["How many restaurants do you have", "How many restaurants have you got"] },
          { prompt: "you / ever / cook / for a celebrity", answers: ["Have you ever cooked for a celebrity"] },
          { prompt: "what / you / cook / at the moment", answers: ["What are you cooking at the moment"] },
          { prompt: "you / open / a new restaurant / next year", answers: ["Are you opening a new restaurant next year", "Will you open a new restaurant next year", "Are you going to open a new restaurant next year"] },
        ],
      },
    ],
  }),
  Qs.lecture("subject-object-indirect"),
  Qs.practice("subject-object-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Ask about the words in bold. Decide whether it is a subject or an object question.",
        items: [
          { source: "**Tom** broke the window.", lead: "Who ___?", answers: ["broke the window"] },
          { source: "Tom broke **the window**.", lead: "What ___?", answers: ["did Tom break"] },
          { source: "**Jane** called you.", lead: "Who ___?", answers: ["called you", "called me"] },
          { source: "You called **Jane**.", lead: "Who ___?", answers: ["did you call", "did I call"] },
          { source: "**The storm** caused the damage.", lead: "What ___?", answers: ["caused the damage"] },
          { source: "Where is the station? (polite)", lead: "Could you tell me ___?", answers: ["where the station is"] },
          { source: "Does this bus go to the airport? (polite)", lead: "Do you know ___?", answers: ["if this bus goes to the airport", "whether this bus goes to the airport"] },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "Who [[*wrote/did write]] 'Romeo and Juliet'?",
          "What [[*happened/did happen]] at the meeting?",
          "Who [[*did you meet/met you]] at the party? (You met someone.)",
          "Which team [[*won/did win]] the match?",
          "Can you tell me what time [[*it is/is it]]?",
        ].join("\n"),
      },
    ],
  }),
  Qs.lecture("question-tags"),
  Qs.practice("question-tags-practice", {
    sections: [
      {
        kind: "cloze",
        instructions: "Add the question tags.",
        layout: "lines",
        text: [
          "It's cold today, [[isn't it]]?",
          "You don't eat meat, [[do you]]?",
          "She has finished, [[hasn't she]]?",
          "They went home early, [[didn't they]]?",
          "You can swim, [[can't you]]?",
          "I'm late, [[aren't I]]?",
          "Let's go out, [[shall we]]?",
          "Close the door, [[will you|would you|can you|could you]]?",
          "Nobody called, [[did they]]?",
          "There isn't any milk, [[is there]]?",
        ].join("\n"),
      },
      {
        kind: "dictation",
        instructions: "Listen and write the sentences with their question tags.",
        items: [
          { text: "You're coming to the party, aren't you?" },
          { text: "He hasn't seen the film, has he?" },
          { text: "We should leave now, shouldn't we?" },
        ],
      },
    ],
  }),
  Qs.lecture("u15-words"),
  Qs.practice("u15-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the preposition at the end of the question.",
        layout: "lines",
        reuse: true,
        text: [
          "Who are you waiting [[for]]?",
          "What are you talking [[about]]?",
          "Where do you come [[from]]?",
          "Who did you go to the cinema [[with]]?",
          "What is this tool used [[for]]?",
          "Which hotel did you stay [[at|in]]?",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the more natural question.",
        layout: "lines",
        text: [
          "[[*Who did you speak to?/To who did you speak?]]",
          "[[*What are you afraid of?/Of what are you afraid?]]",
          "[[*What is she looking for?/What is she looking?]]",
        ].join("\n"),
      },
    ],
  }),
  Qs.practice("u15-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "put off", right: "postpone" },
          { left: "put up with", right: "tolerate" },
          { left: "put out", right: "stop a fire burning" },
          { left: "put on", right: "dress yourself in; gain (weight)" },
          { left: "put up", right: "give someone a place to stay; build" },
          { left: "put away", right: "return something to its place" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "Don't put [[off]] until tomorrow what you can do today.",
          "I can't put [[up with]] this noise any longer!",
          "Firefighters put [[out]] the fire in an hour.",
          "Put [[on]] your coat. It's cold.",
          "My aunt put us [[up]] for the night.",
          "Put your toys [[away]], please.",
        ].join("\n"),
      },
    ],
  }),
  Qs.practice("u15-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Where is the bank?", keyword: "tell", before: "Could you", after: "the bank is?", answers: ["tell me where"] },
          { source: "Who owns this car?", keyword: "belong", before: "Who does this car", after: "?", answers: ["belong to"] },
          { source: "What's the price of this jacket?", keyword: "cost", before: "How much", after: "?", answers: ["does this jacket cost"] },
          { source: "Do you know Anna? I think you do.", keyword: "don't", before: "You know Anna,", after: "?", answers: ["don't you"] },
        ],
      },
    ],
  }),
  Qs.practice("u15-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You're interviewing a candidate for a job. Ask the questions as B, using the cues.",
        roles: ["Candidate", "You"],
        turns: [
          { role: 1, cue: "(ask / how long / work / in sales)", answers: ["How long have you worked in sales", "How long have you been working in sales"] },
          { role: 0, text: "For about five years." },
          { role: 1, cue: "(ask / why / want / this job)", answers: ["Why do you want this job"] },
          { role: 0, text: "Because I'd like a bigger challenge." },
          { role: 1, cue: "(polite / could you tell me / what your strengths are)", answers: ["Could you tell me what your strengths are"] },
          { role: 0, text: "I'm organised and I'm good with people." },
          { role: 1, cue: "(check with a tag / you can start in June)", answers: ["You can start in June, can't you"] },
        ],
      },
    ],
  }),
  Qs.practice("u15-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write ten questions for an interview with a person you admire, and a short introduction.",
        brief: "Mix question types: yes/no, wh-, subject questions, an indirect question and a question tag.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "questions", label: "at least eight question marks", pattern: "\\?", min: 8 },
          { id: "wh", label: "wh- questions", pattern: "\\b(What|Where|When|Why|How|Which|Who)\\b", min: 3 },
          { id: "indirect", label: "an indirect question: Could you tell me / Do you know / I wonder…", pattern: "\\b(could you tell me|do you know|can you tell me|I wonder|would you mind telling me)\\b" },
          { id: "tag", label: "a question tag (…, isn't it? / …, don't you?)", pattern: ",\\s*(isn't|aren't|wasn't|weren't|don't|doesn't|didn't|haven't|hasn't|won't|can't|is|are|do|does|did|have|has|will|can)\\s+(it|you|he|she|they|we|I|there)\\s*\\?" },
        ],
        model: "My grandmother, Olena, was a teacher for forty years and still volunteers at the local library. These are the questions I'd like to ask her.\n\n1. Where did you grow up?\n2. Why did you decide to become a teacher?\n3. Who inspired you most when you were young?\n4. What was the hardest thing about your job?\n5. How has school changed since you started?\n6. Which year did you enjoy most?\n7. Do you still keep in touch with your students?\n8. Could you tell me what you do at the library?\n9. What advice would you give a new teacher?\n10. You still read a book a week, don't you?",
      },
    ],
  }),
  Qs.quiz("u15-quiz", [
    qe("subject-q", "Which is a correct subject question?", "Яке запитання до підмета правильне?", ["Who did call you?", "Who called you?", "Who you called?", "Who did you called?"], "b"),
    qe("indirect", "Which indirect question is correct?", "Яке непряме запитання правильне?", ["Do you know where is the bank?", "Do you know where the bank is?", "Do you know where does the bank?", "Do you know is the bank where?"], "b"),
    qe("tag-am", "'I'm right, ___?'", "'I'm right, ___?'", ["amn't I", "aren't I", "am I not it", "isn't I"], "b"),
    qe("tag-lets", "'Let's dance, ___?'", "'Let's dance, ___?'", ["don't we", "shall we", "will we", "do we"], "b"),
    qe("negative-q", "'Didn't you get my message?' The speaker…", "'Didn't you get my message?' Мовець…", ["is sure you got it", "expected you to get it and is surprised", "doesn't care", "is asking for the first time with no expectation"], "b"),
  ]),
]);

export const prepositionsLinkingModule = Pr.module([
  Pr.lecture("prepositions-place-movement"),
  Pr.practice("place-movement-practice", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the prepositions of place and movement.",
        layout: "lines",
        text: [
          "The cat is sleeping [[under]] the table.",
          "There's a lamp [[between]] the sofa and the armchair.",
          "The bank is [[opposite]] the post office, across the road.",
          "She walked [[into]] the room and sat down.",
          "We drove [[through]] the tunnel.",
          "He swam [[across]] the river.",
          "A plane flew [[over]] our house.",
          "They ran [[out of]] the burning building.",
        ].join("\n"),
      },
      {
        kind: "prompts",
        instructions: "Give directions from the station to the museum, using the cues.",
        example: "turn left / out of the station → Turn left out of the station.",
        items: [
          { prompt: "walk / along / the river", answers: ["Walk along the river"] },
          { prompt: "go / past / the church", answers: ["Go past the church"] },
          { prompt: "cross / the bridge", answers: ["Cross the bridge", "Go across the bridge"] },
          { prompt: "go / through / the park", answers: ["Go through the park", "Walk through the park"] },
          { prompt: "the museum / be / next to / the library", answers: ["The museum is next to the library", "The museum's next to the library"] },
        ],
      },
    ],
  }),
  Pr.lecture("prepositions-time"),
  Pr.practice("time-prepositions-practice", {
    sections: [
      {
        kind: "sort",
        instructions: "In, on or at? Sort the time expressions.",
        groups: [
          { id: "in", label: "in" },
          { id: "on", label: "on" },
          { id: "at", label: "at" },
        ],
        items: [
          { text: "July", group: "in" },
          { text: "Monday", group: "on" },
          { text: "six o'clock", group: "at" },
          { text: "the morning", group: "in" },
          { text: "my birthday", group: "on" },
          { text: "night", group: "at" },
          { text: "2010", group: "in" },
          { text: "Christmas Day", group: "on" },
          { text: "the weekend", group: "at" },
          { text: "summer", group: "in" },
          { text: "Friday evening", group: "on" },
          { text: "noon", group: "at" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Fill in the correct preposition of time.",
        layout: "lines",
        text: [
          "I'll finish the report [[by]] Friday at the latest.",
          "We waited [[until|till]] midnight, but she didn't come.",
          "He fell asleep [[during]] the film.",
          "I've lived here [[for]] six years.",
          "She's been ill [[since]] Tuesday.",
          "We arrived [[on]] time — not a minute late.",
          "Call me [[in]] ten minutes, please.",
        ].join("\n"),
      },
    ],
  }),
  Pr.lecture("linking-words"),
  Pr.practice("linking-words-practice", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Complete the text with the linking words from the bank.",
        layout: "text",
        text: "Working from home has many advantages. [[Firstly]], you don't waste time travelling. [[Moreover]], you can organise your day as you like. [[However]], there are also some problems. Many people feel lonely, and [[as a result]] they work less well. [[Finally]], it can be hard to stop working in the evening. [[In conclusion]], working from home suits some people, but not everyone.",
        extra: ["Because", "Although"],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct linker.",
        layout: "lines",
        text: [
          "It was raining. [[*Therefore/Although]], we stayed at home.",
          "She's very clever. [[*In addition/Despite]], she works hard.",
          "I like tea, [[*whereas/because]] my sister prefers coffee.",
          "He was tired. [[*Nevertheless/So that]], he finished the job.",
          "[[*First of all/In spite]], let me thank you all for coming.",
        ].join("\n"),
      },
      {
        kind: "match",
        instructions: "Match the linking words with their use.",
        pairs: [
          { left: "moreover, in addition, what's more", right: "adding a point" },
          { left: "however, nevertheless, on the other hand", right: "contrasting" },
          { left: "therefore, as a result, consequently", right: "giving a result" },
          { left: "firstly, then, finally", right: "putting points in order" },
          { left: "for example, such as", right: "giving examples" },
          { left: "in conclusion, to sum up", right: "concluding" },
        ],
      },
    ],
  }),
  Pr.lecture("u16-words"),
  Pr.practice("u16-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "I met an old friend [[by]] chance in the street.",
          "Did you break it [[on]] purpose?",
          "We got to the station just [[in]] time to catch the train.",
          "The train left [[on]] time.",
          "I'm [[on]] a diet, so no cake for me.",
          "The book is [[out]] of print.",
          "[[In]] general, people here are friendly.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "I paid twice [[*by/with]] mistake.",
          "Are you [[*for/on]] or against the plan?",
          "The lift is [[*out of/in]] order. Take the stairs.",
        ].join("\n"),
      },
    ],
  }),
  Pr.practice("u16-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "take after", right: "look or behave like an older relative" },
          { left: "take off", right: "remove (clothes); leave the ground (planes)" },
          { left: "take up", right: "start a hobby; fill (time or space)" },
          { left: "take over", right: "take control of" },
          { left: "take back", right: "return something to a shop; admit you were wrong" },
          { left: "take in", right: "deceive; understand" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "She takes [[after]] her mother. They're both very funny.",
          "Take [[off]] your shoes, please.",
          "The plane took [[off]] an hour late.",
          "I've taken [[up]] yoga.",
          "A big company has taken [[over]] our firm.",
          "These jeans are too small. I'll take them [[back]].",
        ].join("\n"),
      },
    ],
  }),
  Pr.practice("u16-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "She looks like her father.", keyword: "after", before: "She", after: "her father.", answers: ["takes after"] },
          { source: "Although it was cold, we went swimming.", keyword: "despite", before: "We went swimming", after: "cold.", answers: ["despite the", "despite it being", "despite its being"] },
          { source: "The meeting has been postponed.", keyword: "put", before: "They have", after: "the meeting.", answers: ["put off"] },
          { source: "We arrived exactly at the right time.", keyword: "on", before: "We arrived", after: ".", answers: ["right on time", "exactly on time", "on time"] },
        ],
      },
    ],
  }),
  Pr.practice("u16-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "A tourist asks you for directions. Answer as B, using the cues.",
        roles: ["Tourist", "You"],
        turns: [
          { role: 0, text: "Excuse me, how do I get to the castle?" },
          { role: 1, cue: "(go straight on / until / the traffic lights)", answers: ["Go straight on until the traffic lights", "Go straight on until you reach the traffic lights", "Go straight on until you get to the traffic lights"] },
          { role: 0, text: "And then?" },
          { role: 1, cue: "(turn right / and walk / along / the river)", answers: ["Turn right and walk along the river"] },
          { role: 0, text: "Is it far?" },
          { role: 1, cue: "(no / it's / opposite / the old bridge)", answers: ["No, it's opposite the old bridge", "No, it is opposite the old bridge"] },
        ],
      },
    ],
  }),
  Pr.practice("u16-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write an opinion essay: 'Is it better to live in the city or in the countryside?'",
        brief: "Introduce the topic, give your arguments in two paragraphs, and finish with a conclusion. Use a range of linking words.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "order", label: "ordering: firstly, secondly, finally…", pattern: "\\b(firstly|secondly|first of all|finally|lastly|to begin with)\\b", min: 2 },
          { id: "adding", label: "adding: moreover, in addition, what's more, also", pattern: "\\b(moreover|in addition|what's more|furthermore|besides)\\b" },
          { id: "contrast", label: "contrasting: however, on the other hand, although", pattern: "\\b(however|on the other hand|although|nevertheless|whereas)\\b" },
          { id: "conclusion", label: "concluding: in conclusion, to sum up, all in all", pattern: "\\b(in conclusion|to sum up|all in all|to conclude)\\b" },
        ],
        model: "Is it better to live in the city or in the countryside?\n\nMore and more people are moving to cities, but many still dream of a quiet life in the country. In my opinion, the city is the better choice for young people.\n\nFirstly, cities offer far more jobs and courses. Moreover, there is always something to do, from concerts to sports clubs. Public transport is also better, so you don't need a car.\n\nOn the other hand, life in the countryside is healthier. The air is cleaner and houses are cheaper. However, it can be lonely, and it often takes hours to get to a hospital or a university.\n\nIn conclusion, although the countryside is peaceful, the city gives young people more opportunities. Finally, they can always move to the country later in life.",
      },
    ],
  }),
  Pr.quiz("u16-quiz", [
    qe("in-on-at", "Which is correct?", "Що правильно?", ["in Monday", "on Monday", "at Monday", "by Monday morning on"], "b"),
    qe("by-until", "'I'll wait ___ six, then I'll go.'", "'I'll wait ___ six, then I'll go.'", ["by", "until", "during", "for"], "b"),
    qe("during-while", "Which is correct?", "Що правильно?", ["during I was asleep", "while the night", "during the night", "while the film"], "c"),
    qe("movement", "Which shows movement from outside to inside?", "Що позначає рух ззовні всередину?", ["in", "into", "inside of", "at"], "b"),
    qe("however", "Which linker contrasts two sentences?", "Яке сполучне слово протиставляє два речення?", ["Moreover", "Therefore", "However", "Firstly"], "c"),
  ]),
  Pr.practice("progress-test-8", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "Who ___ the last piece of cake?", options: ["did eat", "ate", "eaten"], answer: 1 },
          { prompt: "Do you know what time ___?", options: ["does the shop open", "the shop opens", "opens the shop"], answer: 1 },
          { prompt: "She's from Italy, ___?", options: ["isn't she", "is she", "doesn't she"], answer: 0 },
          { prompt: "What are you looking ___?", options: ["–", "for", "to"], answer: 1 },
          { prompt: "The match was put ___ because of the rain.", options: ["off", "up", "out"], answer: 0 },
          { prompt: "We'll meet ___ Saturday morning.", options: ["in", "at", "on"], answer: 2 },
          { prompt: "The thief climbed ___ the window.", options: ["through", "between", "along"], answer: 0 },
          { prompt: "I've been waiting ___ an hour!", options: ["since", "for", "during"], answer: 1 },
          { prompt: "The hotel was expensive. ___, it was worth it.", options: ["However", "Moreover", "Therefore"], answer: 0 },
          { prompt: "He takes ___ his grandfather.", options: ["over", "after", "up"], answer: 1 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "What does this word mean?", keyword: "know", before: "Do you", after: "means?", answers: ["know what this word"] },
          { source: "Who is the owner of this house?", keyword: "belong", before: "Who does this house", after: "?", answers: ["belong to"] },
          { source: "I can't tolerate his rudeness any more.", keyword: "with", before: "I can't put", after: "his rudeness any more.", answers: ["up with"] },
          { source: "The report must be ready no later than Monday.", keyword: "by", before: "The report must be ready", after: ".", answers: ["by Monday"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences.",
        layout: "lines",
        text: [
          "You haven't seen my keys, [[have you]]?",
          "Could you tell me where the toilets [[are]]?",
          "My birthday is [[in]] March.",
          "He walked [[out of|into]] the shop without paying.",
          "[[In conclusion|To sum up]], I believe that cities are better for young people.",
        ].join("\n"),
      },
    ],
  }),
]);
