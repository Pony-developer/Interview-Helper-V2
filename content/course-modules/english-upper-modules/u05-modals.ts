import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("modal-verbs", englishUpperPlan);

export const modalsUpperModule = P.module([
  P.lecture("modals-functions"),
  P.practice("modals-functions-practice", {
    sections: [
      {
        kind: "match",
        instructions: "Match each sentence with its function.",
        pairs: [
          { left: "Could I borrow your car tonight?", right: "asking for permission" },
          { left: "Shall I carry those bags for you?", right: "offering help" },
          { left: "Would you mind closing the window?", right: "making a polite request" },
          { left: "Shall we try the new Thai place?", right: "making a suggestion" },
          { left: "After hours of trying, she managed to start the engine.", right: "a single past achievement" },
          { left: "I could read before I started school.", right: "general past ability" },
          { left: "You may leave when you have finished.", right: "giving permission (formal)" },
        ],
      },
      {
        kind: "dialogue",
        instructions: "You're staying with a host family. Answer as B, using the cues and suitable modals.",
        roles: ["Host", "You"],
        turns: [
          { role: 0, text: "Make yourself at home! Is there anything you need?" },
          { role: 1, cue: "(ask permission, politely / use the washing machine)", answers: ["Could I use the washing machine", "May I use the washing machine", "Would it be OK if I used the washing machine", "Could I use the washing machine, please"] },
          { role: 0, text: "Of course. I'm going to the shops later." },
          { role: 1, cue: "(offer / come with you and help)", answers: ["Shall I come with you and help", "Can I come with you and help", "Would you like me to come with you and help"] },
          { role: 0, text: "That would be lovely. Can you drive, by the way?" },
          { role: 1, cue: "(no / not able to / drive yet)", answers: ["No, I'm not able to drive yet", "No, I can't drive yet", "No, I am not able to drive yet"] },
          { role: 0, text: "No problem. What shall we do this evening?" },
          { role: 1, cue: "(suggest / watch a film)", answers: ["Shall we watch a film", "Why don't we watch a film", "How about watching a film", "We could watch a film"] },
        ],
      },
    ],
  }),
  P.lecture("modals-obligation-upper"),
  P.practice("modals-obligation-upper-practice", {
    sections: [
      {
        kind: "pick-word",
        instructions: "Choose the correct option.",
        layout: "lines",
        text: [
          "You [[*mustn't/needn't]] use your phone while driving. It's illegal.",
          "You [[mustn't/*needn't]] bring food – lunch is provided.",
          "We [[*had to/must]] queue for two hours to get in yesterday.",
          "I [[didn't need to/*needn't have]] cooked so much. Half of it was left over.",
          "We [[*didn't need to/needn't have]] take a taxi, so we walked.",
          "You [[*ought to/had better to]] apologise to her.",
          "You'd better [[*not tell/don't tell]] anyone about this.",
          "He [[*should have/should]] told us he'd be late.",
        ].join("\n"),
      },
      {
        kind: "rewrite",
        instructions: "Rewrite the sentences using the modal in brackets.",
        items: [
          { source: "It's not necessary for you to come. (need)", lead: "You ___ come.", answers: ["needn't", "don't need to", "do not need to"] },
          { source: "It was a mistake to leave the door unlocked. (should)", lead: "You ___ the door unlocked.", answers: ["shouldn't have left", "should not have left"] },
          { source: "I strongly advise you to see a doctor. (better)", lead: "You ___ a doctor.", answers: ["had better see", "'d better see"] },
          { source: "Visitors are not allowed to feed the animals. (must)", lead: "Visitors ___ the animals.", answers: ["mustn't feed", "must not feed"] },
          { source: "It wasn't necessary to buy tickets, but we did. (need)", lead: "We ___ tickets.", answers: ["needn't have bought"] },
        ],
      },
    ],
  }),
  P.lecture("modals-certainty"),
  P.practice("modals-certainty-practice", {
    sections: [
      {
        kind: "prompts",
        instructions: "The office was empty this morning and the window was broken. Make deductions with must, might, could or can't.",
        example: "(sure) someone / break in → Someone must have broken in.",
        card: { title: "What we know", bullets: ["The window is broken from the outside.", "The computers are still on the desks.", "The safe is open and empty.", "Only the manager knows the code.", "The manager was in Paris last night."] },
        items: [
          { prompt: "(sure) the thief / come in through the window", answers: ["The thief must have come in through the window"] },
          { prompt: "(sure, negative) the thief / be interested in the computers", answers: ["The thief can't have been interested in the computers", "The thief couldn't have been interested in the computers"] },
          { prompt: "(sure, negative) the manager / open the safe", answers: ["The manager can't have opened the safe", "The manager couldn't have opened the safe"] },
          { prompt: "(possible) someone / find out the code", answers: ["Someone might have found out the code", "Someone may have found out the code", "Someone could have found out the code"] },
          { prompt: "(possible, now) the thief / still / be in the city", answers: ["The thief might still be in the city", "The thief may still be in the city", "The thief could still be in the city"] },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "I'm sure she forgot about the meeting.", keyword: "must", before: "She", after: "about the meeting.", answers: ["must have forgotten"] },
          { source: "It's impossible that he saw us – it was too dark.", keyword: "can't", before: "He", after: "us – it was too dark.", answers: ["can't have seen"] },
          { source: "Perhaps they're stuck in traffic.", keyword: "might", before: "They", after: "in traffic.", answers: ["might be stuck"] },
          { source: "I expect the parcel will arrive tomorrow.", keyword: "should", before: "The parcel", after: "tomorrow.", answers: ["should arrive"] },
          { source: "I'm sure he was sleeping when you called.", keyword: "been", before: "He", after: "when you called.", answers: ["must have been sleeping"] },
        ],
      },
    ],
  }),
  P.lecture("u05-words"),
  P.practice("u05-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "You need permission [[from]] the head teacher.",
          "She's not capable [[of]] lying.",
          "Nothing can prevent him [[from]] winning.",
          "They succeeded [[in]] reaching the summit.",
          "We were allowed [[to]] leave early.",
          "He has a gift [[for]] languages.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "She's very skilled [[*at/on]] negotiating.",
          "He's banned [[*from/of]] driving for a year.",
          "I'm not used [[*to/for]] being told what to do.",
          "They insisted [[*on/to]] seeing the manager.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u05-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "run away", right: "escape from a place" },
          { left: "run into", right: "meet by chance" },
          { left: "run out of", right: "have no more of something" },
          { left: "run over", right: "hit with a vehicle" },
          { left: "run off with", right: "steal something and leave" },
          { left: "run through", right: "practise; check quickly" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "The boy ran [[away]] from home when he was fifteen.",
          "Guess who I ran [[into]] at the supermarket!",
          "We've run [[out of]] milk. Can you get some?",
          "The cat was nearly run [[over]] by a bus.",
          "The treasurer ran [[off with]] the club's money.",
          "Let's run [[through]] the presentation once more.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u05-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "There's a strong [[possibility::POSSIBLE]] of rain tomorrow.",
          "It's [[obligatory::OBLIGE]] to wear a helmet on the building site.",
          "His [[ability::ABLE]] to stay calm impressed everyone.",
          "Parking here is [[permitted::PERMIT]] only on Sundays.",
          "Her explanation sounded [[unlikely::LIKELY]] to me.",
          "The plan was [[impractical::PRACTICAL]] and too expensive.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u05-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "You mustn't to park here.", answers: ["You mustn't park here.", "You must not park here."] },
          { sentence: "She can to speak four languages.", answers: ["She can speak four languages."] },
          { sentence: "We must leave early yesterday.", answers: ["We had to leave early yesterday."] },
          { sentence: "He might have missed the bus." },
          { sentence: "You don't have to smoke here – it's forbidden.", answers: ["You mustn't smoke here – it's forbidden.", "You can't smoke here – it's forbidden."] },
          { sentence: "He mustn't be at home – his car isn't there.", answers: ["He can't be at home – his car isn't there."] },
          { sentence: "Could you to help me with this?", answers: ["Could you help me with this?"] },
        ],
      },
    ],
  }),
  P.practice("u05-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "It isn't necessary to book in advance.", keyword: "have", before: "You", after: "in advance.", answers: ["don't have to book", "do not have to book"] },
          { source: "Perhaps he didn't get my message.", keyword: "may", before: "He", after: "my message.", answers: ["may not have got", "may not have received", "may not have gotten"] },
          { source: "I managed to finish the report on time.", keyword: "able", before: "I", after: "the report on time.", answers: ["was able to finish"] },
          { source: "It was a mistake not to tell her.", keyword: "told", before: "We", after: "her.", answers: ["should have told", "ought to have told"] },
          { source: "Smoking is not allowed in the building.", keyword: "must", before: "You", after: "in the building.", answers: ["mustn't smoke", "must not smoke"] },
        ],
      },
    ],
  }),
  P.practice("u05-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Your friend's flatmate disappeared with the rent money. Speculate as B, using the cues.",
        roles: ["A", "B"],
        turns: [
          { role: 0, text: "Jake's gone, and so has the rent money! What do you think happened?" },
          { role: 1, cue: "(sure / take it)", answers: ["He must have taken it"] },
          { role: 0, text: "But he's always been so honest." },
          { role: 1, cue: "(possible / be in trouble)", answers: ["He might be in trouble", "He may be in trouble", "He could be in trouble"] },
          { role: 0, text: "Maybe he went back to his parents'?" },
          { role: 1, cue: "(sure, negative / go there – they live abroad)", answers: ["He can't have gone there – they live abroad", "He can't have gone there, they live abroad", "He couldn't have gone there – they live abroad"] },
          { role: 0, text: "So what should we do?" },
          { role: 1, cue: "(advice / call the police)", answers: ["We should call the police", "We'd better call the police", "We ought to call the police", "We had better call the police"] },
        ],
      },
    ],
  }),
  P.practice("u05-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "Write a leaflet for new students at a language school: rules and advice.",
        brief: "Include what students must and mustn't do, what they don't have to do, what they can do, and advice. Use a range of modals.\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "must", label: "obligation: must / have to", pattern: "\\b(must|have to|has to)\\s+\\w+" },
          { id: "mustnt", label: "prohibition: mustn't / aren't allowed to", pattern: "\\b(mustn't|must not|aren't allowed to|are not allowed to|can't|cannot)\\b" },
          { id: "no-obligation", label: "no obligation: don't have to / needn't / don't need to", pattern: "\\b(don't have to|do not have to|needn't|don't need to)\\b" },
          { id: "advice", label: "advice: should / ought to / had better", pattern: "\\b(should|ought to|had better|'d better)\\b" },
          { id: "possibility", label: "possibility or permission: can / may / might / could", pattern: "\\b(can|may|might|could)\\s+\\w+" },
        ],
        model: "Welcome to Bright Lane English School!\n\nRules\nAll students must arrive on time and sign the register. If you are ill, you have to tell the office before 9 a.m. You mustn't use your phone during lessons, and food isn't allowed in the classrooms.\n\nWhat you don't have to do\nYou don't have to buy textbooks – we lend them to you. You needn't bring a dictionary either, as there are plenty in the library.\n\nWhat you can do\nYou can use the computers in the study centre until 8 p.m., and you may borrow up to three books at a time.\n\nAdvice\nYou should speak English as much as possible, even with students from your own country. You'd better book a place on the weekend trips early, because they fill up quickly. And you might want to join a conversation club – it could make a big difference!",
      },
    ],
  }),
  P.quiz("u05-quiz", [
    qe("managed", "Which describes a single success in the past?", "Що описує одноразовий успіх у минулому?", ["I could open the door after an hour.", "I managed to open the door after an hour.", "I can open the door after an hour.", "I might open the door after an hour."], "b"),
    qe("needn't-have", "'You needn't have cooked.' Did they cook?", "'You needn't have cooked.' Чи готували вони?", ["Yes, but it wasn't necessary", "No", "We don't know", "Yes, and it was necessary"], "a"),
    qe("cant-have", "'He can't have seen us.' This means…", "'He can't have seen us.' Це означає…", ["He wasn't allowed to see us.", "I'm sure he didn't see us.", "He is unable to see us now.", "Perhaps he saw us."], "b"),
    qe("should-expect", "'The train should be here soon.' Here 'should' means…", "'The train should be here soon.' Тут 'should' означає…", ["obligation", "criticism", "it's likely, expected", "advice"], "c"),
    qe("better", "Which is correct?", "Що правильно?", ["You had better to go.", "You'd better go.", "You'd better going.", "You better had go."], "b"),
  ]),
]);
