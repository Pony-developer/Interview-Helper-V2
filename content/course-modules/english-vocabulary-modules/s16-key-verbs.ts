import { L, type VocabSection } from "./shared";

export const keyVerbs: VocabSection = {
  slug: "key-verbs",
  title: L("Key verbs", "Ключові дієслова"),
  units: [
    {
      n: 81,
      slug: "make-do-take",
      title: L("Make, do and take: uses and phrases", "Make, do і take: вживання та вирази"),
      groups: [
        {
          title: L("Make: create or produce", "Make: створювати, виробляти"),
          entries: [
            ["make a mistake", "do something wrong", "зробити помилку"],
            ["make a decision", "decide", "ухвалити рішення"],
            ["make a noise", "produce a sound", "шуміти"],
            ["make friends", "start a friendship", "заводити друзів"],
            ["make money", "earn money", "заробляти гроші"],
            ["make an effort", "try hard", "докласти зусиль"],
            ["make a phone call", "call someone", "зателефонувати"],
            ["make sure", "check that something is true or done", "переконатися"],
          ],
        },
        {
          title: L("Do: actions and work", "Do: дії та робота"),
          entries: [
            ["do your homework", "complete schoolwork at home", "робити домашнє завдання"],
            ["do the cooking / cleaning", "do housework", "готувати / прибирати"],
            ["do sb a favour", "help someone", "зробити послугу", "Could you do me a favour?"],
            ["do your best", "try as hard as you can", "робити все можливе"],
            ["do business (with)", "work and trade with", "вести справи (з)"],
            ["do research", "study to discover facts", "проводити дослідження"],
          ],
        },
        {
          title: L("Take: time, actions and things", "Take: час, дії та речі"),
          entries: [
            ["take a photo", "use a camera", "сфотографувати"],
            ["take an exam", "do an exam", "складати іспит"],
            ["take a break", "stop working to rest", "зробити перерву"],
            ["take a seat", "sit down (polite)", "сідайте"],
            ["take part (in)", "be involved in", "брати участь (у)"],
            ["take place", "happen (of a planned event)", "відбуватися", "The wedding will take place in June."],
            ["take care of", "look after", "піклуватися про"],
          ],
        },
      ],
      gaps: [
        "Be quiet! Don't [[make]] a noise — the baby's asleep.",
        "Could you [[do]] me a favour and post this letter?",
        "We worked for three hours, then [[took]] a short break.",
        "Make [[sure]] you lock the door when you leave.",
        "The concert will [[take]] place in the main square.",
        "Don't worry about the test — just do your [[best]].",
      ],
      pick: ["I [[*made/did]] a lot of mistakes in the test.", "Who [[*does/makes]] the cooking in your house?", "Over 200 runners [[*took/made]] part in the race."],
    },
    {
      n: 82,
      slug: "give-keep-miss",
      title: L("Key verbs: give, keep and miss", "Ключові дієслова: give, keep і miss"),
      groups: [
        {
          title: L("Give", "Give"),
          entries: [
            ["give sb a lift", "take someone somewhere in your car", "підвезти когось"],
            ["give sb a call / ring", "phone someone", "зателефонувати комусь"],
            ["give sb a hand", "help someone", "допомогти комусь"],
            ["give a speech", "talk formally to a group", "виголосити промову"],
            ["give sb advice", "tell someone what they should do", "дати пораду"],
            ["give way", "let other cars go first", "поступитися дорогою"],
          ],
        },
        {
          title: L("Keep", "Keep"),
          entries: [
            ["keep (on) doing", "continue doing", "продовжувати", "He keeps calling me."],
            ["keep a diary", "write about your life every day", "вести щоденник"],
            ["keep calm", "stay relaxed", "зберігати спокій"],
            ["keep in touch", "stay in contact", "підтримувати зв'язок"],
            ["keep an eye on", "watch and look after", "наглядати за"],
            ["keep sth to yourself", "not tell others", "тримати в собі"],
          ],
        },
        {
          title: L("Miss", "Miss"),
          entries: [
            ["miss the train", "be too late for it", "запізнитися на потяг"],
            ["miss sb", "be sad that someone is not with you", "сумувати за кимось", "I miss my family."],
            ["miss a lesson / class", "not go to it", "пропустити урок"],
            ["miss an opportunity", "not use a chance", "упустити нагоду"],
            ["miss the point", "not understand the main idea", "не вловити суті"],
          ],
        },
      ],
      gaps: [
        "It's raining — can I give you a [[lift]] home?",
        "Could you give me a [[hand]] with these boxes?",
        "Can you keep an [[eye]] on my bag while I go to the toilet?",
        "I [[miss]] my friends from school a lot.",
        "The phone [[keeps]] ringing, but nobody's there.",
        "Please stay in the car and keep [[calm]].",
      ],
      pick: ["I was ill, so I [[*missed/lost]] two lessons.", "You must [[*give/make]] way to traffic from the right."],
    },
    {
      n: 83,
      slug: "get",
      title: L("Get: uses, phrases and phrasal verbs", "Get: вживання, вирази та фразові дієслова"),
      groups: [
        {
          title: L("Main uses", "Основні значення"),
          entries: [
            ["get a message", "receive a message", "отримати повідомлення", "I got a message from Anna."],
            ["get some bread", "buy some bread", "купити хліба", "Can you get some bread on the way home?"],
            ["get to (a place)", "arrive at a place", "дістатися до", "We got to London at six."],
            ["get dark / cold", "become dark / cold", "темніти / холоднішати", "It's getting dark."],
            ["get my coat", "go and bring back my coat", "принести моє пальто", "Can you get my coat from upstairs?"],
          ],
        },
        {
          title: L("Phrases", "Вирази"),
          entries: [
            ["get ready", "prepare", "готуватися", "Get ready — we're leaving in five minutes."],
            ["get lost", "lose your way", "заблукати"],
            ["get better / worse", "improve / become worse", "покращуватися / погіршуватися"],
            ["get married", "become husband and wife", "одружитися"],
            ["get used to", "become familiar with", "звикнути до", "I'm getting used to the cold."],
            ["get the joke", "understand why it's funny", "зрозуміти жарт"],
          ],
        },
        {
          title: L("Phrasal verbs", "Фразові дієслова"),
          entries: [
            ["get up", "get out of bed", "вставати"],
            ["get on / off", "enter / leave a bus or train", "сідати / виходити"],
            ["get on (with)", "have a good relationship with", "ладнати (з)"],
            ["get back", "return", "повертатися"],
            ["get over", "recover from", "оговтатися"],
            ["get through", "manage to contact on the phone; survive", "додзвонитися; пережити"],
            ["get away with", "not be punished for", "уникнути покарання за"],
          ],
        },
      ],
      gaps: [
        "It's [[getting]] cold — close the window.",
        "What time did you [[get]] home last night?",
        "Hurry up and get [[ready]]! The taxi's here.",
        "I don't [[get]] on with my new boss.",
        "When did you get [[back]] from your holiday?",
        "He cheated in the exam and [[got]] away with it.",
      ],
      pick: ["I'm slowly getting [[*used to/use to]] driving on the left.", "We got [[*off/out]] the bus at the museum."],
    },
    {
      n: 84,
      slug: "go",
      title: L("Go: meanings and expressions", "Go: значення та вирази"),
      groups: [
        {
          title: L("Meanings", "Значення"),
          entries: [
            ["go grey / bald / red", "become grey / bald / red", "сивіти / лисіти / червоніти", "He went red when she smiled."],
            ["isn't going", "isn't working (of a clock or machine)", "не йде, не працює (про механізм)", "My watch isn't going."],
            ["go with", "look good together with", "пасувати до", "Does this tie go with my shirt?"],
            ["has gone", "has disappeared", "минув, зник", "My headache has gone."],
            ["go off", "(of food) become bad; (of an alarm) ring", "зіпсуватися; задзвонити", "The milk has gone off."],
            ["go out", "(of a light or fire) stop burning", "згаснути"],
          ],
        },
        {
          title: L("Expressions", "Вирази"),
          entries: [
            ["go for a walk / swim / drink", "go to do an activity", "піти прогулятися / поплавати / випити"],
            ["go wrong", "stop working well", "піти не так"],
            ["go missing", "disappear", "зникнути"],
            ["go on", "continue; happen", "продовжувати; відбуватися", "What's going on?"],
            ["go ahead", "do something you asked about", "діяти, починати"],
            ["have a go", "try", "спробувати", "Let me have a go."],
            ["on the go", "very busy", "у русі, зайнятий"],
            ["How's it going?", "How are you? (informal)", "Як справи?"],
          ],
        },
      ],
      gaps: [
        "The fish smells bad — I think it's [[gone]] off.",
        "What's going [[on]]? Why is everyone shouting?",
        "Everything went [[wrong]] today: I lost my keys and missed the bus.",
        "I've never tried surfing, but I'd like to have a [[go]].",
        "My grandfather [[went]] grey when he was only thirty.",
        "My alarm didn't go [[off]] this morning, so I overslept.",
      ],
      pick: ["Let's [[*go for/go to]] a walk after dinner.", "This wine [[*goes/makes]] well with fish."],
    },
    {
      n: 85,
      slug: "the-senses",
      title: L("The senses", "Відчуття"),
      groups: [
        {
          title: L("Sense verbs", "Дієслова відчуттів"),
          entries: [
            ["look / see / watch", "use your eyes", "дивитися / бачити / спостерігати"],
            ["hear / listen (to)", "receive sounds / pay attention to sounds", "чути / слухати"],
            ["smell", "notice with your nose", "нюхати; пахнути"],
            ["taste", "notice with your tongue", "куштувати; мати смак"],
            ["touch", "put your hand on something", "торкатися"],
            ["feel", "notice through your body or emotions", "відчувати"],
          ],
        },
        {
          title: L("Sense verbs + adjective / like / as if", "Дієслова відчуттів + прикметник / like / as if"),
          entries: [
            ["look tired", "seem tired from what you see", "мати втомлений вигляд"],
            ["sound interesting", "seem interesting from what you hear", "звучати цікаво"],
            ["smell delicious", "have a very good smell", "смачно пахнути"],
            ["feel soft", "be soft to the touch", "бути м'яким на дотик"],
            ["look like", "be similar in appearance to", "бути схожим на", "She looks like her mother."],
            ["sound like", "seem like from what you hear", "звучати як"],
            ["look as if", "seem from the appearance that", "схоже, що", "It looks as if it's going to rain."],
          ],
          note: L("Use an adjective, not an adverb, after sense verbs: it smells good (NOT well).", "Після дієслів відчуттів уживайте прикметник, а не прислівник: it smells good (НЕ well)."),
        },
        {
          title: L("Verbs easily confused", "Дієслова, які легко сплутати"),
          entries: [
            ["see vs watch", "see: notice; watch: look at something moving for a time", "бачити / дивитися (стежити)"],
            ["hear vs listen", "hear: sounds reach you; listen: you pay attention", "чути / слухати"],
            ["notice", "become aware of", "помічати"],
            ["stare (at)", "look at for a long time", "витріщатися (на)"],
            ["glance (at)", "look quickly", "глянути (на)"],
          ],
        },
      ],
      gaps: [
        "Mmm, that soup [[smells]] delicious!",
        "You [[look]] tired — did you sleep badly?",
        "Your plan [[sounds]] great. Let's do it!",
        "It looks as [[if]] it's going to snow.",
        "Did you [[notice]] her new haircut?",
        "It's rude to [[stare]] at people.",
      ],
      pick: ["We [[*watched/saw]] the match on TV last night.", "I [[*heard/listened]] a strange noise outside.", "This cake tastes [[*good/well]]."],
    },
  ],
  overToYou: {
    instructions: L("Write about a memorable day out.", "Напишіть про незабутній день."),
    brief:
      "Describe a trip, a party or a special day. Use phrases with make, do, take, give, keep, miss, get and go, and sense verbs (it looked/sounded/smelled…). Use at least six from units 81–85.\n\nWrite 80–160 words.",
    model:
      "Last month my friends and I decided to go for a walk in the mountains. We got up very early, made sure we had enough food and took the first train. At first everything went well, but then the weather got worse and it looked as if it was going to rain. We kept calm, took a short break in a little café and had a go at the local soup, which smelled and tasted delicious. On the way back we got lost, and we almost missed the last train. Luckily a farmer gave us a lift to the station. I took lots of photos, and now we keep in touch through them.",
  },
};
