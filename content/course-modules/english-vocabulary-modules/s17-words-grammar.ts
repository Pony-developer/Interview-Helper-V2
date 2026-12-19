import { L, type VocabSection } from "./shared";

export const wordsGrammar: VocabSection = {
  slug: "words-grammar",
  title: L("Words and grammar", "Слова та граматика"),
  units: [
    {
      n: 86,
      slug: "uncountable-nouns",
      title: L("Uncountable nouns", "Незлічувані іменники"),
      groups: [
        {
          title: L("Common uncountable nouns", "Поширені незлічувані іменники"),
          entries: [
            ["advice", "words telling someone what to do", "порада, поради", "She gave me some good advice."],
            ["information", "facts about something", "інформація"],
            ["news", "new information about events", "новини", "The news is good."],
            ["furniture", "chairs, tables, beds…", "меблі"],
            ["luggage", "bags and suitcases for travelling", "багаж"],
            ["equipment", "the things you need for an activity", "обладнання"],
            ["research", "careful study", "дослідження"],
            ["homework", "school work done at home", "домашнє завдання"],
            ["traffic", "vehicles on the road", "дорожній рух"],
            ["accommodation", "a place to stay", "житло"],
            ["weather", "sun, rain, wind…", "погода"],
            ["progress", "development, getting better", "прогрес, успіхи"],
          ],
          note: L(
            "Uncountable nouns have no plural and no 'a/an': some advice, a lot of information, the news is… (NOT an advice, informations).",
            "Незлічувані іменники не мають множини й артикля a/an: some advice, a lot of information, the news is… (НЕ an advice, informations).",
          ),
        },
        {
          title: L("Making uncountable nouns countable", "Як зробити незлічуване злічуваним"),
          entries: [
            ["a piece of advice", "one item of advice", "одна порада"],
            ["a piece of furniture", "one chair, table, etc.", "предмет меблів"],
            ["a bit of luck", "some good luck", "трохи удачі"],
            ["a slice of bread", "one thin piece of bread", "скибка хліба"],
            ["a glass of water", "water in a glass", "склянка води"],
            ["a flash of lightning", "one moment of lightning", "спалах блискавки"],
          ],
        },
      ],
      gaps: [
        "Can I give you a piece of [[advice]]? Don't buy that car.",
        "We need more [[information]] before we decide.",
        "The [[news]] is on at nine o'clock.",
        "How much [[luggage]] are you taking?",
        "We bought some new [[furniture]] for the living room.",
        "You've made a lot of [[progress]] this term.",
      ],
      pick: ["The news [[*is/are]] terrible.", "Can you give me some [[*information/informations]] about the course?", "I have [[*a lot of/many]] homework tonight."],
    },
    {
      n: 87,
      slug: "verb-constructions-1",
      title: L("Verb constructions 1", "Дієслівні конструкції 1"),
      groups: [
        {
          title: L("Verb + -ing", "Дієслово + -ing"),
          entries: [
            ["enjoy doing", "like doing", "отримувати задоволення від", "I enjoy cooking."],
            ["finish doing", "complete doing", "закінчити робити"],
            ["avoid doing", "try not to do", "уникати"],
            ["suggest doing", "propose doing", "пропонувати", "She suggested going by train."],
            ["mind doing", "be unhappy about doing (in questions and negatives)", "заперечувати проти"],
            ["practise doing", "do repeatedly to improve", "практикуватися в"],
            ["consider doing", "think about doing", "розглядати можливість"],
          ],
        },
        {
          title: L("Verb + to infinitive", "Дієслово + інфінітив з to"),
          entries: [
            ["decide to do", "make a decision to do", "вирішити зробити"],
            ["hope to do", "want and expect to do", "сподіватися зробити"],
            ["agree to do", "say yes to doing", "погодитися зробити"],
            ["refuse to do", "say no to doing", "відмовитися зробити"],
            ["offer to do", "say you will do something for someone", "запропонувати зробити"],
            ["promise to do", "say you will certainly do", "пообіцяти зробити"],
            ["manage to do", "succeed in doing something difficult", "зуміти зробити"],
          ],
        },
        {
          title: L("Verb + (object) + preposition + -ing", "Дієслово + (додаток) + прийменник + -ing"),
          entries: [
            ["insist on doing", "say firmly that you will do", "наполягати на"],
            ["apologise (to sb) for doing", "say sorry for doing", "перепрошувати за"],
            ["thank sb for doing", "say thank you for doing", "дякувати за"],
            ["prevent sb from doing", "stop someone doing", "завадити комусь"],
          ],
        },
      ],
      gaps: [
        "I really enjoy [[swimming]] in the sea.",
        "He refused [[to]] pay for the broken window.",
        "We decided [[to]] stay at home because of the rain.",
        "She apologised [[for]] being late.",
        "They managed [[to]] find a hotel at midnight.",
        "He insisted [[on]] paying for everyone's dinner.",
      ],
      pick: ["I've finished [[*reading/to read]] the book.", "She offered [[*to help/helping]] me.", "Do you mind [[*opening/to open]] the window?"],
    },
    {
      n: 88,
      slug: "verb-constructions-2",
      title: L("Verb constructions 2", "Дієслівні конструкції 2"),
      groups: [
        {
          title: L("Verb + object + to infinitive", "Дієслово + додаток + інфінітив з to"),
          entries: [
            ["want sb to do", "wish that someone does", "хотіти, щоб хтось зробив", "I want you to listen."],
            ["ask sb to do", "request that someone does", "просити когось зробити"],
            ["tell sb to do", "order someone to do", "казати комусь зробити"],
            ["advise sb to do", "suggest someone does", "радити комусь"],
            ["remind sb to do", "help someone remember to do", "нагадувати комусь"],
            ["allow sb to do", "let someone do", "дозволяти комусь"],
            ["persuade sb to do", "make someone agree to do", "переконати когось"],
          ],
        },
        {
          title: L("Verb + object + infinitive without to", "Дієслово + додаток + інфінітив без to"),
          entries: [
            ["make sb do", "force someone to do", "змусити когось", "My parents made me tidy my room."],
            ["let sb do", "allow someone to do", "дозволити комусь"],
            ["help sb (to) do", "help someone do", "допомогти комусь зробити"],
          ],
        },
        {
          title: L("Other verbs", "Інші дієслова"),
          entries: [
            ["explain sth to sb", "make clear to someone", "пояснювати щось комусь", "Can you explain this to me? (NOT explain me)"],
            ["borrow sth from sb", "take something you will return", "позичити щось у когось"],
            ["lend sb sth", "give something that will be returned", "позичити комусь щось"],
            ["describe sth to sb", "say what something is like", "описувати щось комусь"],
            ["say vs tell", "say sth (to sb); tell sb sth", "сказати / розповісти"],
          ],
        },
      ],
      gaps: [
        "My boss wants me [[to]] work on Saturday.",
        "Can you remind me [[to]] call the dentist?",
        "The teacher made us [[do]] the exercise again.",
        "My parents didn't let me [[stay]] out late.",
        "I finally persuaded him [[to]] see a doctor.",
        "Could you explain the rules [[to]] me?",
      ],
      pick: ["He [[*told/said]] me to wait.", "She [[*said/told]] that she was tired.", "Can I [[*borrow/lend]] your umbrella?"],
    },
    {
      n: 89,
      slug: "adjectives",
      title: L("Adjectives", "Прикметники"),
      groups: [
        {
          title: L("Gradable and extreme adjectives", "Звичайні та «крайні» прикметники"),
          entries: [
            ["very good → excellent / brilliant", "an extreme form of good", "дуже добрий → чудовий"],
            ["very bad → terrible / awful", "an extreme form of bad", "дуже поганий → жахливий"],
            ["very big → huge", "an extreme form of big", "дуже великий → величезний"],
            ["very tired → exhausted", "an extreme form of tired", "дуже втомлений → виснажений"],
            ["very hungry → starving", "an extreme form of hungry", "дуже голодний → голодний як вовк"],
            ["very cold → freezing", "an extreme form of cold", "дуже холодний → морозний"],
            ["absolutely", "used with extreme adjectives: absolutely amazing", "абсолютно, цілком"],
          ],
        },
        {
          title: L("Adjectives ending in -ing and -ed", "Прикметники на -ing і -ed"),
          entries: [
            ["amazing / amazed", "causing / feeling great surprise", "дивовижний / вражений"],
            ["frightening / frightened", "causing / feeling fear", "страшний / наляканий"],
            ["disappointing / disappointed", "not as good as hoped / feeling sad about it", "що розчаровує / розчарований"],
            ["embarrassing / embarrassed", "making you feel stupid / feeling stupid", "незручний / збентежений"],
            ["relaxing / relaxed", "helping you rest / calm", "розслаблюючий / розслаблений"],
          ],
        },
        {
          title: L("Adjective order and position", "Порядок і місце прикметників"),
          entries: [
            ["opinion before fact", "a lovely old house (NOT an old lovely house)", "оцінка перед фактом"],
            ["size, age, colour", "a big old black car", "розмір, вік, колір"],
            ["asleep / alone / afraid", "used after a verb, not before a noun", "той, що спить / сам / наляканий"],
          ],
        },
      ],
      gaps: [
        "After the marathon I was absolutely [[exhausted]].",
        "Is there anything to eat? I'm [[starving]]!",
        "The film was really [[disappointing]] — the book was much better.",
        "I was so [[embarrassed]] when I called my teacher 'Mum'.",
        "The view from the hotel was absolutely [[amazing]].",
        "The baby is [[asleep]], so please be quiet.",
      ],
      pick: ["The film was [[*absolutely/very]] brilliant.", "I was [[*frightened/frightening]] by the storm.", "They live in a [[*lovely old/old lovely]] house."],
    },
    {
      n: 90,
      slug: "prepositions-place-movement",
      title: L("Prepositions: place and movement", "Прийменники: місце та рух"),
      groups: [
        {
          title: L("Place", "Місце"),
          entries: [
            ["in front of", "facing the front of", "перед"],
            ["behind", "at the back of", "позаду, за"],
            ["opposite", "on the other side, facing", "навпроти"],
            ["next to / beside", "very near, at the side of", "поруч із"],
            ["between", "with one thing on each side", "між"],
            ["above / over", "higher than", "над"],
            ["below / under", "lower than", "під"],
            ["among", "in a group of", "серед"],
          ],
        },
        {
          title: L("Movement", "Рух"),
          entries: [
            ["across", "from one side to the other", "через, упоперек", "We walked across the bridge."],
            ["along", "following a line, like a road or river", "уздовж"],
            ["through", "from one end or side to the other, inside", "крізь, через"],
            ["past", "going by something", "повз"],
            ["towards", "in the direction of", "у напрямку до"],
            ["into / out of", "entering / leaving", "в / з"],
            ["up / down", "to a higher / lower place", "вгору / вниз"],
            ["round / around", "in a circle; to the other side of", "навколо"],
          ],
        },
      ],
      gaps: [
        "The bank is [[opposite]] the station, on the other side of the road.",
        "We drove [[through]] a long tunnel under the mountain.",
        "The cat jumped [[out]] of the box.",
        "Walk [[along]] the river until you see the bridge.",
        "She sat [[between]] her mother and her sister.",
        "The bus went [[past]] my stop, so I had to walk back.",
      ],
      pick: ["We swam [[*across/through]] the river.", "The plane flew [[*over/above on]] the city.", "I found my keys [[*among/between]] all the papers on my desk."],
    },
    {
      n: 91,
      slug: "adverbs",
      title: L("Adverbs", "Прислівники"),
      groups: [
        {
          title: L("Adverbs of frequency and time", "Прислівники частотності та часу"),
          entries: [
            ["hardly ever", "almost never", "майже ніколи"],
            ["occasionally", "sometimes, but not often", "зрідка, час від часу"],
            ["frequently", "often", "часто"],
            ["already", "before now or before expected", "вже"],
            ["yet", "until now (in questions and negatives)", "ще; вже (у питаннях)"],
            ["still", "continuing until now", "досі, все ще"],
            ["just", "a very short time ago", "щойно"],
          ],
        },
        {
          title: L("Adverbs of degree", "Прислівники міри"),
          entries: [
            ["extremely", "very, very", "надзвичайно"],
            ["fairly", "quite, but not very", "досить"],
            ["rather", "quite (often for negative things)", "доволі, досить"],
            ["slightly", "a little", "трохи"],
            ["completely", "totally", "повністю"],
            ["hardly", "almost not", "ледве", "I could hardly hear him."],
          ],
        },
        {
          title: L("Adverbs of manner", "Прислівники способу дії"),
          entries: [
            ["carefully", "with care", "обережно, уважно"],
            ["fluently", "easily and well (speaking)", "вільно"],
            ["fast", "quickly (no -ly)", "швидко"],
            ["hard", "with a lot of effort (hardly is different!)", "старанно, наполегливо"],
            ["well", "the adverb of good", "добре"],
            ["late / lately", "after the usual time / recently", "пізно / останнім часом"],
          ],
        },
      ],
      gaps: [
        "I [[hardly]] ever eat meat — maybe twice a year.",
        "Have you finished your homework [[yet]]?",
        "I've [[already]] seen this film twice.",
        "She speaks Spanish [[fluently]] because she lived in Madrid.",
        "He works very [[hard]]; he's always the last to leave.",
        "It's [[still]] raining. When will it stop?",
      ],
      pick: ["She plays the piano very [[*well/good]].", "He drives too [[*fast/fastly]].", "I've been very busy [[*lately/late]]."],
    },
  ],
  overToYou: {
    instructions: L("Write about your home town, checking the grammar of your words.", "Напишіть про своє рідне місто, стежачи за граматикою слів."),
    brief:
      "Describe where you live and what you usually do there. Use uncountable nouns correctly (advice, information, traffic…), verb patterns (enjoy doing, decide to do, make sb do…), extreme adjectives, prepositions of place and movement, and adverbs. Use at least six from units 86–91.\n\nWrite 80–160 words.",
    model:
      "I live in a fairly small town between two hills. My flat is opposite the station, so the traffic is extremely noisy in the morning. I hardly ever drive; I enjoy walking along the river and across the old bridge to work. Last year I decided to move here because the accommodation is cheap and the people are absolutely lovely. When I arrived, my neighbour gave me a piece of advice: 'Avoid going to the centre on Saturdays.' She was right, it's always crowded. I've made a lot of progress with the local language, and I can speak it quite fluently now. I still miss the city, but I'm very happy here.",
  },
};
