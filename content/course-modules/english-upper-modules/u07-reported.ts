import { planned, qe } from "../english-modules/shared";
import { englishUpperPlan } from "./plan";
import { KEY_WORD, MISTAKES, WORD_FORMATION } from "./u01-tenses";

const P = planned("reported-speech", englishUpperPlan);

export const reportedUpperModule = P.module([
  P.lecture("reported-speech-upper"),
  P.practice("reported-speech-upper-practice", {
    sections: [
      {
        kind: "rewrite",
        instructions: "Report the sentences. Change tenses, pronouns and time words where necessary.",
        items: [
          { source: "'I'm meeting the clients tomorrow,' said Ann.", lead: "Ann said (that) ___.", answers: ["she was meeting the clients the next day", "she was meeting the clients the following day", "she was meeting the clients the day after"] },
          { source: "'We've already sent the invoice,' they told us.", lead: "They told us (that) ___.", answers: ["they had already sent the invoice"] },
          { source: "'I can't come to the meeting this week,' said Tom.", lead: "Tom said (that) ___.", answers: ["he couldn't come to the meeting that week", "he could not come to the meeting that week"] },
          { source: "'Where did you park the car?' she asked me.", lead: "She asked me ___.", answers: ["where I had parked the car"] },
          { source: "'Will the report be ready by Friday?' the manager asked.", lead: "The manager asked ___.", answers: ["if the report would be ready by Friday", "whether the report would be ready by Friday"] },
          { source: "'Water boils at 100°C,' the teacher explained.", lead: "The teacher explained (that) ___.", answers: ["water boils at 100°C", "water boiled at 100°C"] },
          { source: "'You should rest more,' the doctor told her.", lead: "The doctor told her (that) ___.", answers: ["she should rest more"] },
        ],
      },
      {
        kind: "table",
        instructions: "Complete the table of changes in reported speech.",
        columns: ["Direct speech", "Reported speech"],
        rows: [
          ["will", "[[=would]]"],
          ["can", "[[could]]"],
          ["may", "[[might]]"],
          ["must (obligation)", "[[had to|must]]"],
          ["tonight", "[[that night]]"],
          ["next week", "[[the following week|the next week|the week after]]"],
          ["last month", "[[the previous month|the month before]]"],
          ["two days ago", "[[two days before|two days earlier]]"],
          ["these", "[[those]]"],
        ],
      },
    ],
  }),
  P.lecture("reporting-verbs"),
  P.practice("reporting-verbs-practice", {
    sections: [
      {
        kind: "match",
        instructions: "Match each direct sentence with the reporting verb that fits it best.",
        pairs: [
          { left: "'It was me who broke it.'", right: "admit" },
          { left: "'I didn't take your money!'", right: "deny" },
          { left: "'Don't forget to buy bread.'", right: "remind" },
          { left: "'If you're late again, you're fired.'", right: "threaten" },
          { left: "'You really should see a lawyer.'", right: "advise" },
          { left: "'You cheated in the exam!'", right: "accuse" },
          { left: "'I'm the best player in the team.'", right: "boast" },
          { left: "'Please, please don't tell anyone.'", right: "beg" },
        ],
      },
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'I'll definitely call you tonight,' Mark said to me.", keyword: "promised", before: "Mark", after: "that night.", answers: ["promised to call me"] },
          { source: "'Don't swim in the river,' the guide told us.", keyword: "warned", before: "The guide", after: "in the river.", answers: ["warned us not to swim", "warned us against swimming"] },
          { source: "'You broke my laptop!' Sue said to her brother.", keyword: "accused", before: "Sue", after: "her laptop.", answers: ["accused her brother of breaking", "accused him of breaking"] },
          { source: "'Why don't we take the train?' said Ann.", keyword: "suggested", before: "Ann", after: "the train.", answers: ["suggested taking", "suggested that we take", "suggested we take", "suggested that we should take"] },
          { source: "'I'm sorry I lost your book,' he said to me.", keyword: "apologised", before: "He", after: "my book.", answers: ["apologised for losing", "apologised for having lost", "apologised to me for losing"] },
          { source: "'No, I won't sign the contract,' said the client.", keyword: "refused", before: "The client", after: "the contract.", answers: ["refused to sign"] },
        ],
      },
    ],
  }),
  P.practice("reported-dialogue", {
    sections: [
      {
        kind: "cloze",
        instructions: "Read the conversation, then complete the report of it.",
        layout: "text",
        text: "Manager: 'Why are you late again, Sam?'\nSam: 'I'm sorry. My train was cancelled.'\nManager: 'Please leave home earlier tomorrow.'\nSam: 'I will, I promise.'\n\nThe manager asked Sam why he [[was::be]] late again. Sam [[apologised|apologized]] and explained that his train [[had been cancelled|had been canceled::cancel]]. The manager [[asked|told]] him to leave home earlier [[the next day|the following day]]. Sam [[promised]] that he [[would]].",
      },
      {
        kind: "rewrite",
        instructions: "Report what the customer said, using the verb in brackets.",
        items: [
          { source: "'I've been waiting for an hour!' (complain)", lead: "The customer complained that ___.", answers: ["she had been waiting for an hour", "he had been waiting for an hour", "they had been waiting for an hour"] },
          { source: "'Could you bring the bill, please?' (ask)", lead: "She asked the waiter ___.", answers: ["to bring the bill", "if he could bring the bill", "if she could have the bill"] },
          { source: "'I want to see the manager.' (insist on)", lead: "She insisted ___.", answers: ["on seeing the manager"] },
          { source: "'I won't come here again.' (swear)", lead: "She swore ___.", answers: ["never to come there again", "that she would never come there again", "that she wouldn't come there again", "not to come there again"] },
        ],
      },
    ],
  }),
  P.lecture("u07-words"),
  P.practice("u07-prepositions", {
    sections: [
      {
        kind: "word-bank",
        instructions: "Fill in the correct preposition.",
        layout: "lines",
        reuse: true,
        text: [
          "He was accused [[of]] fraud.",
          "She blamed me [[for]] the mistake.",
          "They complained [[about]] the noise.",
          "He boasted [[about]] his new car.",
          "She congratulated me [[on]] my promotion.",
          "He apologised [[for]] interrupting.",
          "The guide warned us [[against]] going out alone.",
        ].join("\n"),
      },
      {
        kind: "pick-word",
        instructions: "Choose the correct preposition.",
        layout: "lines",
        text: [
          "She thanked us [[*for/of]] our help.",
          "He objected [[*to/against]] being searched.",
          "They agreed [[*on/at]] a price.",
          "He criticised them [[*for/about]] wasting money.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u07-phrasal-verbs", {
    sections: [
      {
        kind: "match",
        instructions: "Match the phrasal verbs with their meanings.",
        pairs: [
          { left: "keep up with", right: "stay at the same level or speed as" },
          { left: "keep on", right: "continue (doing)" },
          { left: "keep out", right: "not allow someone to enter" },
          { left: "keep back", right: "not tell; stay at a distance" },
          { left: "keep off", right: "not walk on; avoid (a subject)" },
          { left: "keep to", right: "follow (rules, a plan)" },
        ],
      },
      {
        kind: "cloze",
        instructions: "Complete the sentences with the correct particle(s).",
        layout: "lines",
        text: [
          "It's hard to keep [[up with]] all the changes in technology.",
          "She kept [[on]] talking even when nobody was listening.",
          "A high fence keeps [[out]] the wild animals.",
          "I think he's keeping something [[back]] from us.",
          "Please keep [[off]] the grass.",
          "Let's keep [[to]] the plan we agreed.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u07-word-formation", {
    sections: [
      {
        kind: "cloze",
        instructions: WORD_FORMATION,
        layout: "lines",
        text: [
          "She gave a full [[explanation::EXPLAIN]] of what had happened.",
          "His [[denial::DENY]] did not convince the police.",
          "We received a formal [[complaint::COMPLAIN]] from a customer.",
          "Thank you for the [[information::INFORM]].",
          "The minister made an important [[announcement::ANNOUNCE]].",
          "He was [[unwilling::WILL]] to discuss the matter.",
        ].join("\n"),
      },
    ],
  }),
  P.practice("u07-common-mistakes", {
    sections: [
      {
        kind: "find-error",
        instructions: MISTAKES,
        items: [
          { sentence: "He said me that he was tired.", answers: ["He told me that he was tired.", "He said that he was tired.", "He said to me that he was tired."] },
          { sentence: "She asked me where did I live.", answers: ["She asked me where I lived."] },
          { sentence: "He suggested to go home.", answers: ["He suggested going home.", "He suggested that we go home."] },
          { sentence: "They asked me if I could help them." },
          { sentence: "She told me don't worry.", answers: ["She told me not to worry."] },
          { sentence: "He explained me the problem.", answers: ["He explained the problem to me."] },
          { sentence: "He denied to take the money.", answers: ["He denied taking the money.", "He denied having taken the money."] },
        ],
      },
    ],
  }),
  P.practice("u07-in-other-words", {
    sections: [
      {
        kind: "key-word",
        instructions: KEY_WORD,
        items: [
          { source: "'Remember to lock the door,' Dad said to me.", keyword: "reminded", before: "Dad", after: "the door.", answers: ["reminded me to lock"] },
          { source: "'Do you speak French?' the interviewer asked me.", keyword: "whether", before: "The interviewer asked", after: "French.", answers: ["me whether I spoke", "whether I spoke"] },
          { source: "'Yes, I took the car without asking,' said Ben.", keyword: "admitted", before: "Ben", after: "the car without asking.", answers: ["admitted taking", "admitted having taken", "admitted that he took", "admitted that he had taken"] },
          { source: "'You should invest in property,' my uncle told me.", keyword: "advised", before: "My uncle", after: "in property.", answers: ["advised me to invest"] },
          { source: "'Please stay a bit longer,' they said to us.", keyword: "asked", before: "They", after: "a bit longer.", answers: ["asked us to stay"] },
        ],
      },
    ],
  }),
  P.practice("u07-speaking", {
    sections: [
      {
        kind: "dialogue",
        instructions: "Your colleague missed a meeting with a client. Report what the client said, as B.",
        roles: ["Colleague", "You"],
        turns: [
          { role: 0, text: "How did the meeting go? What did the client say?" },
          { role: 1, cue: "(client: 'We're very happy with the design.')", answers: ["She said they were very happy with the design", "He said they were very happy with the design", "The client said they were very happy with the design"] },
          { role: 0, text: "Great! Anything they didn't like?" },
          { role: 1, cue: "(client: 'The price is too high.' → complain)", answers: ["She complained that the price was too high", "He complained that the price was too high", "The client complained that the price was too high"] },
          { role: 0, text: "Did they ask anything?" },
          { role: 1, cue: "(client: 'When can you start?')", answers: ["She asked when we could start", "He asked when we could start", "The client asked when we could start"] },
          { role: 0, text: "And what did you tell them?" },
          { role: 1, cue: "(promise / send a new offer by Friday)", answers: ["I promised to send a new offer by Friday", "I promised that I would send a new offer by Friday", "I promised to send them a new offer by Friday"] },
        ],
      },
    ],
  }),
  P.practice("u07-writing", {
    sections: [
      {
        kind: "writing",
        instructions: "You interviewed a local business owner for a magazine. Write a report of the interview.",
        brief: "Report what you asked and what they said, using reported questions and a range of reporting verbs (explain, admit, claim, suggest, warn, promise…).\n\nWrite 120–180 words.",
        minWords: 120,
        maxWords: 180,
        checks: [
          { id: "question", label: "a reported question (asked / wanted to know + if, whether or a question word)", pattern: "\\b(asked|wanted to know|wondered|enquired|inquired)\\b[^.]{0,30}\\b(if|whether|what|where|why|how|when|who)\\b" },
          { id: "verbs", label: "at least three different reporting verbs (explained, admitted, claimed, suggested…)", pattern: "\\b(explained|admitted|claimed|suggested|warned|promised|insisted|denied|complained|added|agreed|refused|advised|recommended)\\b", min: 3 },
          { id: "backshift", label: "a backshifted tense (had + past participle, would, could)", pattern: "\\b(had\\s+\\w+(ed|en|wn|lt|ne|ght|ung)|would|could)\\b" },
        ],
        model: "Last week I interviewed Marco Bellini, who opened the Corner Bakery in our town twenty years ago.\n\nI asked him why he had decided to become a baker. He explained that his grandfather had owned a bakery in Naples and that he had always loved the smell of fresh bread. He admitted that the first years had been very difficult and claimed that he had once worked for three months without a single day off.\n\nWhen I asked whether he had any plans for the future, he said that he would open a second shop next year. He also suggested that young people should learn a trade rather than follow the crowd to university. Finally, he warned me that his chocolate croissants were addictive – and he was right!",
      },
    ],
  }),
  P.quiz("u07-quiz", [
    qe("no-backshift", "When can the tense stay the same in reported speech?", "Коли час у непрямій мові може не змінюватися?", ["Never", "When the information is still true or a general fact", "Only with questions", "Only with 'tell'"], "b"),
    qe("question-order", "Which is correct?", "Що правильно?", ["She asked where was the station.", "She asked where the station was.", "She asked where is the station?", "She asked where did the station be."], "b"),
    qe("suggest", "Which is correct?", "Що правильно?", ["He suggested us to leave.", "He suggested leaving.", "He suggested to leave.", "He suggested us leaving to."], "b"),
    qe("accuse", "'You stole it!' → She accused him ___ it.", "'You stole it!' → She accused him ___ it.", ["to steal", "of stealing", "for stealing", "that stealing"], "b"),
    qe("deny", "'I didn't do it.' → He ___ doing it.", "'I didn't do it.' → He ___ doing it.", ["refused", "denied", "admitted", "promised"], "b"),
  ]),
]);
