import { planned, qe } from "./shared";

const P = planned("infinitive-ing");
const R = planned("revision-1");

const KEY_WORD = "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.";

export const infinitiveIngModule = P.module([
  P.lecture("infinitive-forms"),
  P.lecture("ing-form"),
  P.practice("infinitive-or-ing", {
    sections: [
      {
        kind: "sort",
        instructions: "Which pattern follows each verb?",
        groups: [
          { id: "to", label: "+ to-infinitive" },
          { id: "ing", label: "+ -ing" },
          { id: "bare", label: "+ object + bare infinitive" },
        ],
        items: [
          { text: "decide", group: "to" },
          { text: "enjoy", group: "ing" },
          { text: "make", group: "bare" },
          { text: "promise", group: "to" },
          { text: "avoid", group: "ing" },
          { text: "let", group: "bare" },
          { text: "manage", group: "to" },
          { text: "mind", group: "ing" },
          { text: "refuse", group: "to" },
          { text: "suggest", group: "ing" },
          { text: "afford", group: "to" },
          { text: "finish", group: "ing" },
        ],
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct form.",
        layout: "lines",
        text: [
          "Everyone enjoys [[to go/*going]] on holiday.",
          "We managed [[repairing/*to repair]] the roof before the storm.",
          "My parents let me [[to use/*use]] their car.",
          "I'd rather [[*stay/to stay]] at home tonight.",
          "She's thinking of [[to change/*changing]] her job.",
          "You had better [[*leave/to leave]] now.",
          "[[*Swimming/Swim]] is good exercise.",
          "He made us [[to wait/*wait]] outside.",
        ].join("\n"),
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the to-infinitive, the bare infinitive or the -ing form.",
        layout: "lines",
        text: [
          "I can't afford [[to buy::buy]] a new laptop.",
          "Would you mind [[closing::close]] the window?",
          "It's no use [[crying::cry]] about it now.",
          "We went out without [[saying::say]] goodbye.",
          "I'm looking forward to [[meeting::meet]] your family.",
          "The teacher made him [[do::do]] the test again.",
          "She seems [[to be::be]] happy in her new job.",
          "There's no point [[in arguing|arguing::argue]] with him.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("change-of-meaning", {
    sections: [
      {
        kind: "match",
        instructions: "Match each sentence to its meaning.",
        pairs: [
          { left: "I remember locking the door.", right: "I locked it, and I have that memory." },
          { left: "Remember to lock the door.", right: "Don't forget to do it." },
          { left: "He stopped smoking.", right: "He gave up the habit." },
          { left: "He stopped to smoke.", right: "He paused in order to have a cigarette." },
          { left: "Try opening the window.", right: "Do it as an experiment to see if it helps." },
          { left: "I tried to open the window.", right: "I made an effort, but it was difficult." },
          { left: "I regret to tell you…", right: "I'm sorry I have to give you bad news." },
          { left: "I regret telling you.", right: "I'm sorry that I told you." },
        ],
      },
      {
        kind: "rewrite",
        instructions: "Complete the second sentence with remember, forget, stop, try or regret and the right form of the verb.",
        items: [
          { source: "I posted the letter. I can see myself doing it.", lead: "I remember ___ the letter.", answers: ["posting"] },
          { source: "Please post the letter. Don't forget!", lead: "Remember ___ the letter.", answers: ["to post"] },
          { source: "We were driving and we needed petrol, so we pulled in at a garage.", lead: "We stopped ___ some petrol.", answers: ["to buy", "to get"] },
          { source: "I'm sorry I shouted at you.", lead: "I regret ___ at you.", answers: ["shouting", "having shouted"] },
          { source: "If the soup is bland, add some salt and see.", lead: "Try ___ some salt.", answers: ["adding"] },
        ],
      },
    ],
  }),
  P.lecture("too-enough"),
  P.practice("too-enough-practice", {
    sections: [
      {
        kind: "unscramble",
        instructions: "Put the words in the correct order.",
        items: [
          { words: ["The", "coffee", "is", "too", "hot", "to", "drink."] },
          { words: ["She", "isn't", "old", "enough", "to", "vote."] },
          { words: ["We", "haven't", "got", "enough", "time", "to", "finish."] },
          { words: ["It", "was", "too", "dark", "for", "us", "to", "see."] },
          { words: ["He", "speaks", "too", "quickly", "for", "me", "to", "understand."] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "That bag is so heavy that she can't lift it.", keyword: "enough", before: "That bag isn't", after: "for her to lift.", answers: ["light enough"] },
          { source: "The shelf is so high that I can't reach it.", keyword: "too", before: "That shelf", after: "to reach.", answers: ["is too high for me"] },
          { source: "He's very young. He can't drive.", keyword: "old", before: "He isn't", after: "drive.", answers: ["old enough to"] },
          { source: "There aren't enough chairs for everyone.", keyword: "too", before: "There are", after: "chairs for everyone.", answers: ["too few"] },
        ],
      },
    ],
  }),
  P.lecture("participles"),
  P.practice("participles-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the -ing or the -ed adjective.",
        layout: "lines",
        text: [
          "The film was so [[bored/*boring]] that I fell asleep.",
          "I'm really [[*interested/interesting]] in history.",
          "We were [[*shocked/shocking]] by the news.",
          "It was an [[exhausted/*exhausting]] journey.",
          "She felt [[*embarrassed/embarrassing]] when she fell over.",
          "His jokes are very [[amused/*amusing]].",
        ].join("\n"),
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences with a participle clause.",
        items: [
          { source: "She was walking home and she saw an accident.", lead: "___, she saw an accident.", answers: ["Walking home", "While walking home"] },
          { source: "He had finished his work, so he went home.", lead: "___, he went home.", answers: ["Having finished his work"] },
          { source: "Because I didn't know the way, I asked a policeman.", lead: "___, I asked a policeman.", answers: ["Not knowing the way"] },
          { source: "The man who is standing at the door is my uncle.", lead: "The man ___ is my uncle.", answers: ["standing at the door"] },
          { source: "The cars which are made in this factory are expensive.", lead: "The cars ___ are expensive.", answers: ["made in this factory"] },
        ],
      },
    ],
  }),
  P.lecture("u04-words"),
  P.practice("u04-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the preposition. Remember that the verb after it takes -ing.",
        layout: "lines",
        reuse: true,
        text: [
          "She insisted [[on]] paying for dinner.",
          "I'm thinking [[of|about]] learning to dance.",
          "He succeeded [[in]] passing the exam.",
          "They apologised [[for]] being late.",
          "We're looking forward [[to]] seeing you.",
          "Nothing can stop him [[from]] going.",
          "She's capable [[of]] doing much better.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "I'm not used [[*to/for]] working on Sundays.",
          "Thank you [[*for/of]] helping me.",
          "She accused him [[*of/for]] lying.",
          "Are you good [[in/*at]] cooking?",
          "We congratulated her [[*on/for]] winning the race.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u04-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "carry on", right: "continue" },
          { left: "carry out", right: "perform (an experiment, a plan, orders)" },
          { left: "carry off", right: "succeed in doing something difficult; win" },
          { left: "carry away", right: "make someone lose control from excitement" },
          { left: "carry over", right: "keep something for later" },
        ],
        extra: ["take something upstairs"],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle.",
        layout: "lines",
        text: [
          "Please carry [[on]] with your work while I'm out.",
          "Doctors are carrying [[out]] tests to find out what's wrong.",
          "It was a difficult speech, but she carried it [[off]] brilliantly.",
          "Don't get carried [[away]] and spend all your money!",
          "You can carry [[over]] five days of holiday to next year.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u04-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "Playing football near the road is dangerous.", keyword: "to", before: "It is", after: "football near the road.", answers: ["dangerous to play"] },
          { source: "The teacher made them rewrite the essay.", keyword: "made", before: "They", after: "rewrite the essay.", answers: ["were made to"] },
          { source: "Talking is not allowed during the exam.", keyword: "talk", before: "Nobody", after: "during the exam.", answers: ["is allowed to talk", "may talk", "can talk", "is permitted to talk"] },
          { source: "The house needs someone to tidy it.", keyword: "tidying", before: "The house", after: ".", answers: ["needs tidying"] },
          { source: "I'd prefer to walk rather than take the bus.", keyword: "rather", before: "I'd", after: "take the bus.", answers: ["rather walk than"] },
        ],
      },
    ],
  }),
  P.practice("u04-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Talk about likes, dislikes and plans. Answer as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "What do you like doing at the weekend?" },
          { role: 1, cue: "(enjoy / go hiking)", answers: ["I enjoy going hiking", "I enjoy hiking"] },
          { role: 0, text: "Is there anything you can't stand?" },
          { role: 1, cue: "(can't stand / wait in queues)", answers: ["I can't stand waiting in queues", "I cannot stand waiting in queues"] },
          { role: 0, text: "And what about next summer?" },
          { role: 1, cue: "(hope / travel around Scotland)", answers: ["I hope to travel around Scotland"] },
          { role: 0, text: "Can you afford it?" },
          { role: 1, cue: "(yes / manage / save some money)", answers: ["Yes, I've managed to save some money", "Yes, I managed to save some money", "Yes, I have managed to save some money"] },
        ],
      },
    ],
  }),
  P.practice("u04-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "A friend is starting university in a new city. Write an email with advice.",
        brief: "Use verb patterns: try + -ing, remember to…, avoid + -ing, it's worth + -ing, don't forget to…, make sure you…\n\nWrite 80–140 words.",
        minWords: 80,
        maxWords: 140,
        checks: [
          { id: "to-inf", label: "a verb + to-infinitive (remember to, try to, decide to…)", pattern: "\\b(remember|forget|try|decide|need|want|hope|plan|manage|learn)\\s+to\\s+\\w+" },
          { id: "ing", label: "a verb + -ing (avoid, enjoy, suggest, consider, worth…)", pattern: "\\b(avoid|enjoy|suggest|consider|worth|mind|keep|recommend)\\s+\\w+ing\\b" },
          { id: "prep-ing", label: "a preposition + -ing (without, before, instead of…)", pattern: "\\b(without|before|after|instead of|by|of|about|on|in)\\s+\\w+ing\\b" },
        ],
        model: "Hi Dan,\n\nCongratulations on getting into university! Here's some advice for your first weeks.\n\nFirst, try joining a few clubs. It's the easiest way to meet people, and it's worth doing even if you feel shy. Remember to register with a doctor as soon as you arrive. Avoid spending all your money in the first month – cook at home instead of eating out every day.\n\nDon't forget to call your parents now and then! And if you feel homesick, keep busy. You'll soon get used to living on your own.\n\nGood luck,\nMaria",
      },
    ],
  }),
  P.quiz("u04-quiz", [
    qe("enjoy", "Which is correct?", "Що правильно?", ["I enjoy to swim.", "I enjoy swimming.", "I enjoy swim.", "I enjoy to swimming."], "b"),
    qe("make-let", "Which is correct?", "Що правильно?", ["They made us to wait.", "They made us wait.", "They made us waiting.", "They made to us wait."], "b"),
    qe("stop", "'She stopped to talk to him.' What does it mean?", "'She stopped to talk to him.' Що це означає?", ["She stopped talking to him.", "She paused so that she could talk to him.", "She never talks to him.", "She didn't want to talk."], "b"),
    qe("enough", "Which word order is correct?", "Який порядок слів правильний?", ["He isn't enough tall.", "He isn't tall enough.", "He isn't enough tall to.", "He enough isn't tall."], "b"),
    qe("bored", "Which is correct?", "Що правильно?", ["The lesson was bored.", "I was boring in the lesson.", "I was bored in the lesson.", "The bored lesson was long."], "c"),
    qe("look-forward", "Which is correct?", "Що правильно?", ["I look forward to hear from you.", "I look forward to hearing from you.", "I look forward hearing from you.", "I look forward for hearing from you."], "b"),
  ]),
  P.practice("progress-test-2", {
    sections: [
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "'What are you doing in August?' 'I ___ in a hotel in Spain.'", options: ["will work", "am working", "will have worked"], answer: 1 },
          { prompt: "'Did you see the news?' 'No, but I ___ it this evening.'", options: ["will probably watch", "will have watched", "will have been watching"], answer: 0 },
          { prompt: "This time next week I ___ in the Alps.", options: ["will ski", "ski", "will be skiing"], answer: 2 },
          { prompt: "I'd like ___ for a picnic tomorrow.", options: ["going", "to go", "go"], answer: 1 },
          { prompt: "Please knock before ___ the room.", options: ["to enter", "entering", "enter"], answer: 1 },
          { prompt: "You'd better ___ your homework before dinner.", options: ["finish", "to finish", "finishing"], answer: 0 },
          { prompt: "I saw the lightning ___ the tree.", options: ["hitting", "to hit", "hit"], answer: 2 },
          { prompt: "You'll soon get used to ___ long hours.", options: ["work", "working", "have worked"], answer: 1 },
          { prompt: "By the end of the year she ___ there for a decade.", options: ["will work", "has worked", "will have been working"], answer: 2 },
          { prompt: "'The children's party finishes at 6.' 'OK, I ___ them up on my way home.'", options: ["'ll pick", "'m picking", "pick"], answer: 0 },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "This coat is too small for me.", keyword: "enough", before: "This coat", after: "for me.", answers: ["isn't big enough", "is not big enough", "isn't large enough"] },
          { source: "The exercise is so difficult that I can't do it.", keyword: "too", before: "The exercise is", after: "to do.", answers: ["too difficult for me"] },
          { source: "Saving money for the future is useful.", keyword: "to", before: "It is", after: "money for the future.", answers: ["useful to save"] },
          { source: "I plan to visit my grandparents next week.", keyword: "going", before: "I'm", after: "my grandparents next week.", answers: ["going to visit"] },
        ],
      },
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct form.",
        layout: "lines",
        text: [
          "They managed [[to open::open]] the door with a credit card.",
          "The boys were too tired [[to play::play]] football.",
          "I fancy [[going::go]] to the cinema tonight.",
          "Joe left without [[having|eating|having eaten::have]] breakfast.",
          "My parents let me [[have::have]] a party for my birthday.",
          "I'll text you when the film [[finishes|ends::finish]].",
        ].join("\n"),
      },
    ],
  }),
]);

export const revision1Module = R.module([
  R.practice("revision-1-tenses", {
    sections: [
      {
        kind: "cloze",
        instructions: "Put the verbs in brackets into the correct tense.",
        layout: "letter",
        text: "Dear Jack,\n\nI'm sorry I [[haven't written|have not written::not/write]] for so long. We [[moved::move]] to Bristol in March, and since then I [[have been|'ve been::be]] incredibly busy. At the moment I [[am working|'m working::work]] at a design studio, and I [[love::love]] it. Before I got this job, I [[had never worked::never/work]] in an office.\n\nNext month my sister [[is coming|'s coming::come]] to stay, and we [[are going to explore|'re going to explore|are exploring|'re exploring::explore]] the coast. By the time she leaves, I [[will have shown|'ll have shown::show]] her every café in town!\n\nHope to hear from you soon,\nEllie",
      },
      {
        kind: "multiple-choice",
        instructions: "Choose the correct answer.",
        items: [
          { prompt: "I ___ my keys. Have you seen them?", options: ["lost", "have lost", "had lost"], answer: 1 },
          { prompt: "While we ___ in the park, it started to snow.", options: ["walked", "were walking", "have walked"], answer: 1 },
          { prompt: "I ___ him since we left school.", options: ["don't see", "haven't seen", "didn't see"], answer: 1 },
          { prompt: "Hurry up! The film ___ in five minutes.", options: ["starts", "will have started", "has started"], answer: 0 },
          { prompt: "We used to ___ in a tiny flat.", options: ["living", "live", "lived"], answer: 1 },
          { prompt: "When we got to the station, the train ___.", options: ["already left", "has already left", "had already left"], answer: 2 },
        ],
      },
    ],
  }),
  R.practice("revision-1-patterns", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Underline the correct item.",
        layout: "lines",
        text: [
          "Everyone enjoys [[to go/go/*going]] on holiday.",
          "You must [[eating/to eat/*eat]] lots of fresh vegetables.",
          "I would rather [[*learn/learning/to learn]] French than Spanish.",
          "He is tired of [[to work/*working/work]] in that office.",
          "I have decided [[*to have/having/have]] a party next weekend.",
          "They refused [[*to give/give/giving]] him any more money.",
        ].join("\n"),
      },
      {
        kind: "word-bank",
        instructions: "Fill in the gaps with the words from the bank.",
        layout: "lines",
        reuse: true,
        text: [
          "Tom wants to concentrate [[on]] his medical studies.",
          "Lots of children are afraid [[of]] the dark.",
          "That wardrobe belongs [[to]] my sister.",
          "School breaks [[up]] for the summer next week.",
          "Doctors are carrying [[out]] tests to find out what is wrong.",
          "Our car broke [[down]] on the way to the airport.",
          "She was brought [[up]] in a small village.",
        ].join("\n"),
      },
    ],
  }),
  R.practice("revision-1-transformations", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I've never read such an interesting book.", keyword: "ever", before: "It's the most", after: "read.", answers: ["interesting book I have ever", "interesting book I've ever"] },
          { source: "I haven't finished painting the house yet.", keyword: "still", before: "I", after: "the house.", answers: ["am still painting", "'m still painting"] },
          { source: "The teacher made us do the test again.", keyword: "made", before: "We", after: "the test again.", answers: ["were made to do"] },
          { source: "It's a long time since they last went out.", keyword: "have", before: "They", after: "for a long time.", answers: ["have not gone out", "haven't gone out", "haven't been out", "have not been out"] },
          { source: "They didn't begin eating until everyone had arrived.", keyword: "before", before: "They waited until everyone", after: "eating.", answers: ["had arrived before starting", "had arrived before they started", "had come before starting"] },
        ],
      },
      {
        kind: "find-error",
        instructions: "Correct the mistakes. One sentence is correct.",
        items: [
          { sentence: "I am living here since 2010.", answers: ["I have lived here since 2010.", "I have been living here since 2010.", "I've lived here since 2010.", "I've been living here since 2010."] },
          { sentence: "She suggested to go to the beach.", answers: ["She suggested going to the beach."] },
          { sentence: "When I will see him, I'll tell him.", answers: ["When I see him, I'll tell him.", "When I see him, I will tell him."] },
          { sentence: "We were having dinner when the lights went out." },
          { sentence: "He isn't enough old to drive.", answers: ["He isn't old enough to drive.", "He is not old enough to drive."] },
        ],
      },
    ],
  }),
  R.quiz("revision-1-quiz", [
    qe("tense-1", "'I ___ here for five years.' (and I still work here)", "'I ___ here for five years.' (і досі тут працюю)", ["work", "worked", "have worked", "am working"], "c"),
    qe("tense-2", "'When I arrived, they ___ dinner.' (dinner was already over)", "'When I arrived, they ___ dinner.' (вечеря вже скінчилася)", ["had", "were having", "had had", "have had"], "c"),
    qe("tense-3", "'The plane ___ at 6:40 tomorrow morning.' (timetable)", "'The plane ___ at 6:40 tomorrow morning.' (розклад)", ["leaves", "will have left", "is leaving to", "left"], "a"),
    qe("pattern-1", "Which is correct?", "Що правильно?", ["I can't afford going.", "I can't afford to go.", "I can't afford go.", "I can't afford gone."], "b"),
    qe("pattern-2", "Which is correct?", "Що правильно?", ["Let me to help you.", "Let me help you.", "Let me helping you.", "Let me helped you."], "b"),
  ]),
]);
