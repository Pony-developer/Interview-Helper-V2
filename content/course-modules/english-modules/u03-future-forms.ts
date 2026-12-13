import { planned, qe } from "./shared";

const P = planned("future-forms");

export const futureFormsModule = P.module([
  P.lecture("will-going-to"),
  P.practice("will-or-going-to", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose will or be going to.",
        layout: "dialogue",
        text: [
          "A: Why have you bought all that paint?",
          "B: I [['ll paint/*'m going to paint]] the living room this weekend.",
          "A: The phone's ringing.",
          "B: Don't worry, I [[*'ll get/'m going to get]] it.",
          "A: Look at those clouds!",
          "B: Yes, it [['ll rain/*'s going to rain]] any minute.",
          "A: I think robots [[*will do/are going to do]] most jobs one day.",
          "B: This bag is really heavy.",
          "A: Give it to me. I [[*'ll carry/'m going to carry]] it for you.",
          "B: Have you decided about the summer?",
          "A: Yes, we [['ll visit/*'re going to visit]] my cousins in Italy. We booked the flights yesterday.",
        ].join("\n"),
      },
      {
        kind: "dialogue",
        instructions: "React to what your friend says. Use will for decisions, offers and promises, and going to for plans.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "I've got a terrible headache." },
          { role: 1, cue: "(offer / get you some water)", answers: ["I'll get you some water", "I will get you some water", "Shall I get you some water"] },
          { role: 0, text: "Thanks. By the way, what are your plans for next year?" },
          { role: 1, cue: "(plan / study in Canada)", answers: ["I'm going to study in Canada", "I am going to study in Canada"] },
          { role: 0, text: "Wow. Don't forget to write to me!" },
          { role: 1, cue: "(promise / write every week)", answers: ["I promise I'll write every week", "I'll write every week", "I promise I will write every week", "I will write every week"] },
        ],
      },
    ],
  }),
  P.lecture("present-for-future"),
  P.practice("arrangements-timetables", {
    sections: [
      {
        kind: "prompts",
        instructions: "Look at Dr Wells's diary for tomorrow and write about her arrangements. Use the present continuous.",
        example: "At 9:00 she's meeting the hospital director.",
        card: {
          title: "Friday",
          columns: ["Time", "Arrangement"],
          rows: [
            ["10:30", "give a lecture to students"],
            ["13:00", "have lunch with Professor Hall"],
            ["15:00", "visit the new lab"],
            ["19:30", "fly to Madrid"],
          ],
        },
        items: [
          { prompt: "10:30", answers: ["At 10:30 she's giving a lecture to students", "At 10:30 she is giving a lecture to students", "She's giving a lecture to students at 10:30"] },
          { prompt: "13:00", answers: ["At 13:00 she's having lunch with Professor Hall", "At 13:00 she is having lunch with Professor Hall", "At one o'clock she's having lunch with Professor Hall", "She's having lunch with Professor Hall at 13:00"] },
          { prompt: "15:00", answers: ["At 15:00 she's visiting the new lab", "At 15:00 she is visiting the new lab", "At three o'clock she's visiting the new lab", "She's visiting the new lab at 15:00"] },
          { prompt: "19:30", answers: ["At 19:30 she's flying to Madrid", "At 19:30 she is flying to Madrid", "She's flying to Madrid at 19:30"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the present simple or the present continuous with a future meaning.",
        layout: "dialogue",
        text: [
          "Tom: What [[are you doing::you/do]] on Saturday?",
          "Mia: I [[am going|'m going::go]] to a concert with Jess. It [[starts::start]] at eight.",
          "Tom: How [[are you getting::you/get]] there?",
          "Mia: We [[are taking|'re taking::take]] the train. The last one back [[leaves::leave]] at 11:45.",
          "Tom: Call me as soon as you [[get::get]] home, OK?",
          "Mia: I will, but don't wait up. I won't be back until the concert [[finishes|ends::finish]].",
        ].join("\n"),
      },
    ],
  }),
  P.lecture("future-continuous-perfect"),
  P.practice("future-continuous-perfect-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "Mark is training for a marathon. Say what he will be doing (in progress) and what he will have done (finished) by the times given.",
        example: "At 7 a.m. tomorrow he'll be running in the park.",
        items: [
          { prompt: "this time next week / run / the marathon", answers: ["This time next week he'll be running the marathon", "This time next week he will be running the marathon"] },
          { prompt: "by Friday / finish / his training", answers: ["By Friday he'll have finished his training", "By Friday he will have finished his training"] },
          { prompt: "by the end of the race / run / 42 kilometres", answers: ["By the end of the race he'll have run 42 kilometres", "By the end of the race he will have run 42 kilometres", "By the end of the race he'll have run forty-two kilometres"] },
          { prompt: "at noon on Sunday / celebrate / with his friends", answers: ["At noon on Sunday he'll be celebrating with his friends", "At noon on Sunday he will be celebrating with his friends"] },
          { prompt: "by May / train / for a whole year", answers: ["By May he'll have been training for a whole year", "By May he will have been training for a whole year"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the future continuous, future perfect or future perfect continuous.",
        layout: "lines",
        text: [
          "Don't call me at nine. I [[will be having|'ll be having::have]] dinner.",
          "By 2030, scientists [[will have found|'ll have found::find]] a cure, I'm sure.",
          "Next June we [[will have been living|'ll have been living::live]] here for ten years.",
          "[[Will you be using::you/use]] the car tonight? I'd like to borrow it.",
          "By the time you arrive, I [[will have cooked|'ll have cooked::cook]] dinner.",
          "This time tomorrow we [[will be lying|'ll be lying::lie]] on a beach in Crete.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("future-forms-review", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "'What are your plans for the summer?' 'I ___ with my cousins in the country.'", options: ["will stay", "am going to stay", "will have stayed"], answer: 1 },
          { prompt: "'Are you ready?' 'Yes, I ___ in a minute.'", options: ["will be leaving", "leave", "have left"], answer: 0 },
          { prompt: "'The match ___ at 3 p.m. on Saturday.'", options: ["starts", "will have started", "is going to start"], answer: 0 },
          { prompt: "'I'm cold.' 'I ___ the window.'", options: ["'m going to close", "'ll close", "close"], answer: 1 },
          { prompt: "I'll phone you as soon as I ___ the results.", options: ["will get", "get", "am getting"], answer: 1 },
          { prompt: "By the end of the month, she ___ for this company for twenty years.", options: ["will work", "will be working", "will have been working"], answer: 2 },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct future form.",
        layout: "letter",
        text: "Dear Grandma,\n\nGreat news! I [[am starting|'m starting::start]] my new job on Monday. The office is in the city centre, so I [[am going to move|'m going to move|am moving|'m moving::move]] into a flat there next month. My first day [[begins|starts::begin]] at 8:30, and by lunchtime I [[will have met|'ll have met::meet]] the whole team. I'm sure I [[will love|'ll love::love]] it.\n\nI [[will call|'ll call::call]] you as soon as I [[finish::finish]] on Monday evening.\n\nLots of love,\nLily",
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I'll tell you when I will know.", answers: ["I'll tell you when I know.", "I will tell you when I know."] },
          { sentence: "Look at that car! It will crash!", answers: ["Look at that car! It's going to crash!", "Look at that car! It is going to crash!"] },
          { sentence: "What time does the next train leave?" },
          { sentence: "By next year I will finish my degree.", answers: ["By next year I will have finished my degree.", "By next year I'll have finished my degree."] },
          { sentence: "We will meet the Smiths tonight at eight. It's all arranged.", answers: ["We are meeting the Smiths tonight at eight. It's all arranged.", "We're meeting the Smiths tonight at eight. It's all arranged."] },
        ],
      },
    ],
  }),
  P.lecture("u03-words"),
  P.practice("u03-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "There has been a big increase [[in]] food prices.",
          "What's the reason [[for]] the delay?",
          "Nobody has found a solution [[to]] the problem.",
          "I'd like to make a complaint [[about]] the service.",
          "She has a lot of experience [[in|of]] marketing.",
          "There's no need [[for]] you to come.",
          "We need to talk about the cause [[of]] the accident.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "Can you give me some advice [[*on/for]] buying a car?",
          "The damage [[to/*of]] the building was serious.",
          "I've had an invitation [[*to/for]] their wedding.",
          "There was a sharp fall [[*in/of]] temperatures overnight.",
          "Have you got the key [[for/*to]] the back door?",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u03-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "call back", right: "phone somebody again" },
          { left: "call off", right: "cancel" },
          { left: "call for", right: "require; collect somebody" },
          { left: "call in", right: "visit briefly" },
          { left: "call on", right: "ask somebody formally to do something" },
        ],
        extra: ["shout loudly"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "The match was called [[off]] because of the snow.",
          "I'm busy now. Can I call you [[back]] in ten minutes?",
          "This situation calls [[for]] quick action.",
          "Why don't you call [[in]] on your way home?",
          "The mayor called [[on]] everyone to save water.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u03-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.",
        items: [
          { source: "I plan to learn Japanese next year.", keyword: "going", before: "I", after: "Japanese next year.", answers: ["am going to learn", "'m going to learn"] },
          { source: "The concert will finish before we get there.", keyword: "have", before: "The concert", after: "by the time we get there.", answers: ["will have finished", "'ll have finished"] },
          { source: "The ferry's departure time is 6 a.m.", keyword: "leaves", before: "The ferry", after: "6 a.m.", answers: ["leaves at"] },
          { source: "Don't come at seven – I'll be in the middle of cooking.", keyword: "be", before: "At seven I", after: "dinner.", answers: ["will be cooking", "'ll be cooking"] },
          { source: "We meet the clients on Tuesday. It's all arranged.", keyword: "meeting", before: "We", after: "on Tuesday.", answers: ["are meeting the clients", "'re meeting the clients"] },
        ],
      },
    ],
  }),
  P.practice("u03-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Arrange to meet a friend. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Are you free on Saturday afternoon?" },
          { role: 1, cue: "(no / meet my cousin at two)", answers: ["No, I'm meeting my cousin at two", "No, I am meeting my cousin at two"] },
          { role: 0, text: "What about Sunday? There's a great film on." },
          { role: 1, cue: "(sounds good / what time / start?)", answers: ["Sounds good. What time does it start", "Sounds good, what time does it start"] },
          { role: 0, text: "Half past six. Shall we meet outside the cinema?" },
          { role: 1, cue: "(fine / I / be there at quarter past)", answers: ["Fine, I'll be there at quarter past", "Fine. I'll be there at quarter past six", "Fine, I will be there at quarter past", "Fine, I'll be there at a quarter past"] },
        ],
      },
    ],
  }),
  P.practice("u03-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write an email to a friend about your plans for the summer.",
        brief: "Say what you have already arranged (present continuous), what you intend to do (going to), what you think will happen (will) and what you will be doing at a certain time.\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "arrangement", label: "an arrangement: present continuous (I'm flying, we're staying…)", pattern: "\\b(I'm|I am|we're|we are|she's|he's|they're)\\s+\\w+ing\\b" },
          { id: "going-to", label: "an intention: be going to", pattern: "\\bgoing to\\s+\\w+" },
          { id: "will", label: "a prediction or promise: will / 'll", pattern: "\\b(will|'ll|won't)\\b" },
          { id: "future-cont", label: "the future continuous: will be + -ing", pattern: "\\b(will|'ll)\\s+be\\s+\\w+ing\\b" },
        ],
        model: "Hi Sam,\n\nThe summer is almost here! I'm flying to Greece on 2nd July, and I'm staying with my aunt in Thessaloniki for two weeks. I'm going to learn to windsurf there, and I'm going to read lots of books.\n\nIn August I'm working at a café in town, so I won't have much free time. But I think it'll be fun, and I'll save some money for the autumn.\n\nThis time next month I'll be lying on a Greek beach! Why don't you come and visit? I'm sure my aunt won't mind.\n\nWrite soon,\nAlex",
      },
    ],
  }),
  P.quiz("u03-quiz", [
    qe("evidence", "Which form do we use for a prediction based on what we can see now?", "Яку форму вживаємо для прогнозу на основі того, що бачимо зараз?", ["will", "be going to", "present simple", "future perfect"], "b"),
    qe("decision", "'The phone's ringing.' — Which reply is best?", "'The phone's ringing.' — Яка відповідь найкраща?", ["I'm going to answer it.", "I'll answer it.", "I answer it.", "I'll have answered it."], "b"),
    qe("timetable", "Which sentence talks about a timetable?", "Яке речення говорить про розклад?", ["The plane lands at 6.", "I'm landing at 6.", "I'll land at 6.", "I'm going to land at 6."], "a"),
    qe("time-clause", "Which is correct?", "Що правильно?", ["I'll call you when I'll arrive.", "I'll call you when I arrive.", "I call you when I'll arrive.", "I'm calling you when I'll arrive."], "b"),
    qe("future-perfect", "'By 6 p.m. I'll have finished.' This means…", "'By 6 p.m. I'll have finished.' Це означає…", ["I'll start at 6", "I'll be working at 6", "the work will be complete before 6", "I finished yesterday at 6"], "c"),
  ]),
]);
