import { planned, qe } from "./shared";

const P = planned("present-forms");

export const presentFormsModule = P.module([
  P.lecture("present-simple-continuous"),
  P.practice("spelling-s-ing", {
    sections: [
      {
        kind: "sort",
        instructions: "Put the verbs into the correct group and write the third person singular (he/she/it).",
        example: "kiss → + es → kisses",
        groups: [
          { id: "s", label: "+ s" },
          { id: "es", label: "+ es (-ss, -sh, -ch, -x, -o)" },
          { id: "ies", label: "consonant + y → ies" },
        ],
        items: [
          { text: "wash", group: "es", form: ["washes"] },
          { text: "study", group: "ies", form: ["studies"] },
          { text: "play", group: "s", form: ["plays"] },
          { text: "go", group: "es", form: ["goes"] },
          { text: "reply", group: "ies", form: ["replies"] },
          { text: "relax", group: "es", form: ["relaxes"] },
          { text: "buy", group: "s", form: ["buys"] },
          { text: "catch", group: "es", form: ["catches"] },
          { text: "hurry", group: "ies", form: ["hurries"] },
          { text: "visit", group: "s", form: ["visits"] },
          { text: "miss", group: "es", form: ["misses"] },
          { text: "worry", group: "ies", form: ["worries"] },
        ],
      },
      {
        kind: "table",
        instructions: "Write the -ing form.",
        columns: ["Verb", "-ing form", "Rule"],
        rows: [
          ["read", "[[=reading]]", "+ ing"],
          ["make", "[[making]]", "-e → -ing"],
          ["lie", "[[lying]]", "-ie → -ying"],
          ["swim", "[[swimming]]", "double consonant + ing"],
          ["write", "[[writing]]", "-e → -ing"],
          ["begin", "[[beginning]]", "double consonant + ing"],
          ["tie", "[[tying]]", "-ie → -ying"],
          ["travel", "[[travelling|traveling]]", "-l doubles (British English)"],
          ["study", "[[studying]]", "+ ing"],
          ["shop", "[[shopping]]", "double consonant + ing"],
        ],
      },
    ],
  }),
  P.practice("simple-or-continuous", {
    sections: [
      {
        kind: "prompts",
        instructions: "Our world is changing. Use the prompts to write sentences in the present continuous.",
        example: "more people / work from home → More people are working from home.",
        items: [
          { prompt: "prices / go up", answers: ["Prices are going up", "Prices are rising"] },
          { prompt: "the Arctic ice / melt", answers: ["The Arctic ice is melting"] },
          { prompt: "cities / get / more crowded", answers: ["Cities are getting more crowded"] },
          { prompt: "more people / learn / languages online", answers: ["More people are learning languages online"] },
          { prompt: "electric cars / become / cheaper", answers: ["Electric cars are becoming cheaper"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the present simple or the present continuous.",
        layout: "letter",
        text: "Hi Mark,\n\nI [[='m sitting]] (sit) in a café near my new office. I usually [[start::start]] work at nine, but today I [[am waiting|'m waiting::wait]] for a delivery, so I'm late. My boss [[doesn't mind|does not mind::not/mind]] because I often [[stay::stay]] late. At the moment we [[are preparing|'re preparing::prepare]] a big presentation, and everyone [[is working|'s working::work]] hard. What [[are you doing::you/do]] these days? [[Do you still play::you/still/play]] tennis on Saturdays?\n\nWrite soon,\nEmma",
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "Water [[*boils/is boiling]] at 100°C.",
          "Be quiet! The baby [[sleeps/*is sleeping]].",
          "My brother [[*lives/is living]] in Canada. He moved there ten years ago.",
          "I [[stay/*am staying]] with friends until I find a flat.",
          "The train to Leeds [[*leaves/is leaving]] at 6:15 every morning.",
          "You [[always lose/*are always losing]] your keys! It's so annoying.",
          "Look, the sun [[*is coming/comes]] out.",
          "How often [[*do you go/are you going]] to the gym?",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("state-verbs-frequency"),
  P.practice("adverbs-of-frequency", {
    sections: [
      {
        kind: "insert-word",
        instructions: "Put the adverb in brackets in the correct place.",
        items: [
          { sentence: "We go to the cinema on Fridays.", word: "often", positions: [1] },
          { sentence: "She is late for work.", word: "never", positions: [2] },
          { sentence: "Do you cook at the weekend?", word: "usually", positions: [2] },
          { sentence: "I can understand his accent.", word: "rarely", positions: [2] },
          { sentence: "They have breakfast together.", word: "sometimes", positions: [1, 0] },
          { sentence: "He doesn't drink coffee after six.", word: "usually", positions: [2, 1] },
          { sentence: "My parents are at home on Sundays.", word: "always", positions: [3] },
        ],
      },
      {
        kind: "prompts",
        instructions: "Look at Lena's week and write sentences with adverbs of frequency.",
        example: "Lena always gets up at 6:30.",
        card: {
          title: "Lena's week",
          columns: ["Activity", "How often"],
          rows: [
            ["walk to work", "usually"],
            ["eat lunch at her desk", "often"],
            ["watch TV in the evening", "rarely"],
            ["go to bed after midnight", "never"],
            ["be tired on Fridays", "always"],
          ],
        },
        items: [
          { prompt: "walk to work", answers: ["Lena usually walks to work", "She usually walks to work"] },
          { prompt: "eat lunch at her desk", answers: ["Lena often eats lunch at her desk", "She often eats lunch at her desk"] },
          { prompt: "watch TV in the evening", answers: ["Lena rarely watches TV in the evening", "She rarely watches TV in the evening"] },
          { prompt: "go to bed after midnight", answers: ["Lena never goes to bed after midnight", "She never goes to bed after midnight"] },
          { prompt: "be tired on Fridays", answers: ["Lena is always tired on Fridays", "She is always tired on Fridays", "She's always tired on Fridays", "Lena's always tired on Fridays"] },
        ],
      },
    ],
  }),
  P.practice("state-verbs", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct form. Remember that some verbs change their meaning in the continuous.",
        layout: "lines",
        text: [
          "I [[*think/am thinking]] this film is brilliant.",
          "Be quiet, I [[think/*am thinking]] about the problem.",
          "This soup [[*tastes/is tasting]] delicious.",
          "The chef [[tastes/*is tasting]] the sauce to check the salt.",
          "We [[*have/are having]] a big garden.",
          "We [[have/*are having]] a barbecue in the garden right now.",
          "I [[*don't understand/am not understanding]] what you mean.",
          "She [[sees/*is seeing]] the doctor at four o'clock.",
          "This bag [[*belongs/is belonging]] to Sarah.",
        ].join("\n"),
      },
      {
        kind: "find-error",
        instructions: "Find and correct the mistakes. Two sentences are correct.",
        items: [
          { sentence: "I am knowing her very well.", answers: ["I know her very well."] },
          { sentence: "Are you wanting a cup of tea?", answers: ["Do you want a cup of tea?"] },
          { sentence: "He is having two sisters.", answers: ["He has two sisters.", "He has got two sisters.", "He's got two sisters."] },
          { sentence: "They are having lunch at the moment." },
          { sentence: "This coat is costing too much.", answers: ["This coat costs too much."] },
          { sentence: "I'm thinking of changing my job." },
          { sentence: "She is preferring tea to coffee.", answers: ["She prefers tea to coffee."] },
        ],
      },
    ],
  }),
  P.lecture("present-perfect"),
  P.practice("for-since-time-words", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with words from the bank. You can use a word more than once.",
        layout: "lines",
        reuse: true,
        extra: ["ago"],
        text: [
          "I've lived in this town [[since]] 2015.",
          "We've been waiting [[for]] forty minutes.",
          "Have you [[ever]] been to Japan?",
          "I've [[just]] finished my homework. Can I go out now?",
          "Has the post arrived [[yet]]?",
          "She has [[already]] booked the tickets, so we don't need to.",
          "They haven't spoken to each other [[since]] the argument.",
          "I've read three chapters [[so far]].",
        ].join("\n"),
      },
      {
        kind: "insert-word",
        instructions: "Put the word in brackets in the correct place.",
        items: [
          { sentence: "Have you finished your report?", word: "already", positions: [2] },
          { sentence: "We have had dinner.", word: "already", positions: [2] },
          { sentence: "She has come back from holiday.", word: "just", positions: [2] },
          { sentence: "Have you eaten octopus?", word: "ever", positions: [2] },
          { sentence: "We have met his parents.", word: "never", positions: [2] },
        ],
      },
    ],
  }),
  P.practice("perfect-simple-or-continuous", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the present perfect or the present perfect continuous.",
        layout: "dialogue",
        text: [
          "Anna: You look tired. What [[have you been doing::you/do]]?",
          "Ben: I [[have been painting|'ve been painting::paint]] the kitchen since eight o'clock.",
          "Anna: How many walls [[have you painted::you/paint]]?",
          "Ben: Only two. I [[have been working|'ve been working::work]] really slowly.",
          "Anna: Never mind. [[Have you had::you/have]] lunch yet?",
          "Ben: No, I [[haven't eaten|have not eaten::not/eat]] anything all day.",
          "Anna: Well, I [[have just made|'ve just made::just/make]] some sandwiches. Come on!",
        ].join("\n"),
      },
      {
        kind: "prompts",
        instructions: "It's 4 p.m. Look at the information and write two sentences about each person: how long they have been doing it and how much they have done.",
        example: "Tom has been writing emails since nine o'clock. He has written thirty emails.",
        card: {
          title: "Since this morning",
          columns: ["Name", "Started", "Activity", "Done so far"],
          rows: [
            ["Kate", "10 o'clock", "bake cakes", "6 cakes"],
            ["Sam", "8 o'clock", "interview people", "5 people"],
            ["the twins", "noon", "pick apples", "3 baskets"],
          ],
        },
        items: [
          { prompt: "Kate / bake cakes / since", answers: ["Kate has been baking cakes since 10 o'clock", "Kate has been baking cakes since ten o'clock", "Kate's been baking cakes since 10 o'clock", "Kate's been baking cakes since ten o'clock"] },
          { prompt: "Kate / bake / 6 cakes", answers: ["She has baked six cakes", "She has baked 6 cakes", "Kate has baked six cakes", "Kate has baked 6 cakes", "She's baked six cakes", "She's baked 6 cakes"] },
          { prompt: "Sam / interview people / for eight hours", answers: ["Sam has been interviewing people for eight hours", "Sam has been interviewing people for 8 hours", "Sam's been interviewing people for eight hours"] },
          { prompt: "Sam / interview / 5 people", answers: ["He has interviewed five people", "He has interviewed 5 people", "Sam has interviewed five people", "Sam has interviewed 5 people", "He's interviewed five people"] },
          { prompt: "the twins / pick apples / since noon", answers: ["The twins have been picking apples since noon"] },
          { prompt: "the twins / pick / 3 baskets", answers: ["They have picked three baskets", "They have picked 3 baskets", "The twins have picked three baskets", "They've picked three baskets", "They have picked three baskets of apples"] },
        ],
      },
    ],
  }),
  P.practice("been-or-gone", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose have/has been (to) or have/has gone (to).",
        layout: "lines",
        text: [
          "'Where's Dad?' 'He [[has been/*has gone]] to the bank. He'll be back soon.'",
          "I [[*have been/have gone]] to Paris three times.",
          "'Is Lucy at home?' 'No, she [[has been/*has gone]] out.'",
          "'Where [[*have you been/have you gone]]?' 'At the dentist's.'",
          "They [[have been/*have gone]] on holiday. They're away until Sunday.",
        ].join("\n"),
      },
      {
        kind: "cloze",
        instructions: "Fill in been or gone.",
        layout: "dialogue",
        text: [
          "Max: Hi, Jo. Is Paul home?",
          "Jo: No, he's [[gone]] to the gym.",
          "Max: Again? He's [[been]] there every day this week!",
          "Jo: I know. And Mum has [[gone]] shopping, so I'm alone.",
          "Max: Have you ever [[been]] to that new pizza place?",
          "Jo: Yes, I've [[been]] there twice. It's great!",
        ].join("\n"),
      },
    ],
  }),
  P.practice("present-forms-review", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "'Is Peter in?' 'Yes, but he ___ a bath right now.'", options: ["has", "is having", "has had"], answer: 1 },
          { prompt: "'I didn't know you could ski.' 'Oh yes, I ___ since I was six.'", options: ["ski", "am skiing", "have been skiing"], answer: 2 },
          { prompt: "'Have you read this book?' 'Yes, I ___ it twice.'", options: ["have read", "have been reading", "am reading"], answer: 0 },
          { prompt: "'What time does the film start?' 'It ___ at 8.30.'", options: ["starts", "is starting", "has started"], answer: 0 },
          { prompt: "'Your hands are dirty!' 'I ___ the car.'", options: ["repair", "have been repairing", "am repairing"], answer: 1 },
          { prompt: "'Where's Kim?' 'She ___ to the post office.'", options: ["has been", "has gone", "goes"], answer: 1 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct present form.",
        layout: "text",
        text: "My name is Ola and I [[come::come]] from Poland. I [[have lived|'ve lived|have been living|'ve been living::live]] in Dublin for three years. At the moment I [[am studying|'m studying::study]] engineering, and in my free time I [[work::work]] in a bookshop. I [[have never been|'ve never been::never/be]] so busy in my life, but I [[love::love]] it here. This week my parents [[are visiting|'re visiting::visit]] me, so I [[have taken|'ve taken::take]] a few days off.",
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I live here since 2018.", answers: ["I have lived here since 2018.", "I've lived here since 2018.", "I have been living here since 2018.", "I've been living here since 2018."] },
          { sentence: "She works in the garden at the moment.", answers: ["She is working in the garden at the moment.", "She's working in the garden at the moment."] },
          { sentence: "Have you finished the report already?" },
          { sentence: "Water is boiling at 100 degrees.", answers: ["Water boils at 100 degrees."] },
          { sentence: "How long do you know Jane?", answers: ["How long have you known Jane?"] },
          { sentence: "He has broke his leg.", answers: ["He has broken his leg."] },
        ],
      },
    ],
  }),
  P.lecture("u01-words"),
  P.practice("u01-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "Who are you waiting [[for]]?",
          "Stop looking [[at]] your phone and listen [[to]] me!",
          "This umbrella belongs [[to]] my grandmother.",
          "My cousin comes [[from]] Brazil.",
          "We live [[in]] a small flat near the station.",
          "My mother works [[for]] an international company.",
          "Why don't you stay [[at]] home tonight?",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "I like listening [[*to/at]] podcasts on the train.",
          "Can you look [[for/*at]] this photo and tell me who it is?",
          "I'm looking [[*for/at]] my glasses. Have you seen them?",
          "She lives [[on/*in]] Manchester.",
          "He works [[*for/at]] a bank called First Trust.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u01-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "break down", right: "stop working (of a machine); lose control of your feelings" },
          { left: "break into", right: "enter a building by force" },
          { left: "break out", right: "begin suddenly (a war, a fire); escape" },
          { left: "break up", right: "end a relationship; stop for the holidays (schools)" },
          { left: "break off", right: "stop talking suddenly; end an agreement" },
        ],
        extra: ["start a new hobby"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "Our car broke [[down]] on the motorway, so we called a mechanic.",
          "A fire broke [[out]] in the old factory last night.",
          "Thieves broke [[into]] the museum and stole two paintings.",
          "Schools break [[up]] for the summer at the end of June.",
          "She broke [[off]] in the middle of her sentence when the door opened.",
          "Tom and Lisa broke [[up]] after five years together.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u01-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.",
        items: [
          { source: "I've never had such a good meal.", keyword: "ever", before: "It's the best meal", after: ".", answers: ["I have ever had", "I've ever had"] },
          { source: "She started learning Spanish two years ago.", keyword: "been", before: "She", after: "Spanish for two years.", answers: ["has been learning"] },
          { source: "They haven't finished building the stadium.", keyword: "still", before: "They", after: "the stadium.", answers: ["are still building"] },
          { source: "I've never flown in a helicopter before.", keyword: "first", before: "It's the", after: "flown in a helicopter.", answers: ["first time I have", "first time I've"] },
          { source: "When did you move to London?", keyword: "long", before: "How", after: "in London?", answers: ["long have you lived", "long have you been living", "long have you been"] },
          { source: "The last time I saw Mike was in May.", keyword: "seen", before: "I", after: "May.", answers: ["have not seen Mike since", "haven't seen Mike since", "haven't seen him since", "have not seen him since"] },
        ],
      },
    ],
  }),
  P.practice("u01-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "You're meeting an old friend. Answer as B, using the cues. Type, or press the microphone and speak.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Hey! I haven't seen you for ages. What are you doing these days?" },
          { role: 1, cue: "(work / at a hospital / this year)", answers: ["I'm working at a hospital this year", "I am working at a hospital this year"] },
          { role: 0, text: "Really? How long have you been working there?" },
          { role: 1, cue: "(for six months)", answers: ["I've been working there for six months", "For six months", "I have been working there for six months"] },
          { role: 0, text: "And do you still live in the city centre?" },
          { role: 1, cue: "(no / move / to the suburbs)", answers: ["No, I've moved to the suburbs", "No, I have moved to the suburbs"] },
          { role: 0, text: "Oh, nice. Have you made any new friends there?" },
          { role: 1, cue: "(yes / meet / some great neighbours)", answers: ["Yes, I've met some great neighbours", "Yes, I have met some great neighbours"] },
        ],
      },
    ],
  }),
  P.practice("u01-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a short article for a school magazine: how is your town changing?",
        brief: "Say what is happening now (present continuous), what has already changed (present perfect) and what people usually do (present simple). Finish with your opinion.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "continuous", label: "a change in progress: is/are + -ing", pattern: "\\b(is|are|'s|'re)\\s+(\\w+ly\\s+)?\\w+ing\\b" },
          { id: "perfect", label: "a change that has happened: has/have + past participle", pattern: "\\b(has|have|'ve|hasn't|haven't)\\s+(already\\s+|just\\s+|recently\\s+|never\\s+)?\\w+(ed|en|wn|lt|ne|ght|un|ung)\\b" },
          { id: "frequency", label: "an adverb of frequency (usually, often, never…)", pattern: "\\b(always|usually|often|sometimes|rarely|seldom|never)\\b" },
          { id: "time", label: "a time expression with for, since or nowadays", pattern: "\\b(for|since|nowadays|these days)\\b" },
        ],
        model: "My town is changing fast. These days, builders are turning the old factory into flats, and the council is building a new cycle path along the river. More people are cycling to work, so the roads are getting quieter.\n\nA lot has already changed. The old cinema has closed, but a big library has opened in the main square, and it has quickly become the most popular place in town. Several new cafés have appeared since last summer.\n\nPeople here usually shop at the market on Saturdays, and they often meet friends in the park. I think most of the changes are good, but I hope the town never loses its friendly atmosphere.",
      },
    ],
  }),
  P.quiz("u01-quiz", [
    qe("now-or-habit", "Which sentence describes an action happening now?", "Яке речення описує дію, що відбувається зараз?", ["She works in a bank.", "She is working in the garden.", "She has worked here for years.", "She often works late."], "b"),
    qe("state-verb", "Which sentence is correct?", "Яке речення правильне?", ["I'm understanding you now.", "I understand you now.", "I have understanding you.", "I understanding you."], "b"),
    qe("since-for", "Choose the correct option: 'We've known each other ___ 2010.'", "Оберіть правильний варіант: 'We've known each other ___ 2010.'", ["for", "since", "ago", "from"], "b"),
    qe("been-gone", "'Ann has gone to Rome.' Where is Ann now?", "'Ann has gone to Rome.' Де Анна зараз?", ["In Rome or on her way there", "Back at home", "We don't know if she went", "She never went"], "a"),
    qe("perfect-continuous", "Which sentence stresses how long an activity has lasted?", "Яке речення наголошує, як довго триває дія?", ["I've read the book.", "I've been reading for three hours.", "I read every evening.", "I'm reading now."], "b"),
    qe("frequency-position", "Where does the adverb go? 'He ___ is ___ late.' (never)", "Де стоїть прислівник? 'He ___ is ___ late.' (never)", ["He never is late.", "He is never late.", "Never he is late.", "He is late never."], "b"),
  ]),
]);
