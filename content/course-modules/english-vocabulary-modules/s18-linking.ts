import { L, type VocabSection } from "./shared";

export const linking: VocabSection = {
  slug: "connecting-linking",
  title: L("Connecting and linking", "Сполучення та зв'язки"),
  units: [
    {
      n: 92,
      slug: "time-sequence",
      title: L("Time and sequence", "Час і послідовність"),
      groups: [
        {
          title: L("Time linkers", "Часові сполучники"),
          entries: [
            ["when", "at the time that", "коли"],
            ["as soon as", "immediately after", "щойно, як тільки", "I'll call you as soon as I arrive."],
            ["before", "earlier than", "перед тим як"],
            ["after", "later than", "після того як"],
            ["until / till", "up to the time when", "доки не, до"],
            ["while", "during the time that", "поки, тоді як", "I fell asleep while I was reading."],
            ["as", "at the same moment that", "коли, саме тоді як", "As I left the house, it started to rain."],
            ["during", "at some time in a period (+ noun)", "під час", "during the film"],
          ],
          note: L(
            "After time linkers, use the present for the future: I'll text you when I get there (NOT when I will get).",
            "Після часових сполучників для майбутнього вживаємо теперішній час: I'll text you when I get there (НЕ when I will get).",
          ),
        },
        {
          title: L("Sequence", "Послідовність"),
          entries: [
            ["first / firstly", "used for the first point or action", "спершу, по-перше"],
            ["then / next", "used for the following action", "потім, далі"],
            ["after that", "following that", "після цього"],
            ["finally", "used for the last action", "нарешті, наостанок"],
            ["at first", "at the beginning (things changed later)", "спочатку"],
            ["eventually / in the end", "after a long time or a lot of problems", "зрештою"],
            ["meanwhile", "at the same time, while that happened", "тим часом"],
          ],
        },
      ],
      gaps: [
        "I'll phone you as [[soon]] as I land.",
        "Wait here [[until]] I come back.",
        "Somebody stole my bag [[while]] I was on the beach.",
        "Please turn off your phones [[during]] the performance.",
        "First, chop the onions. [[Then]] fry them in oil.",
        "We looked for the cat for hours, and [[eventually]] we found it in the garage.",
      ],
      pick: ["I'll tell her when she [[*arrives/will arrive]].", "[[*At first/Firstly]] I hated the job, but now I love it.", "I met him [[*during/while]] the holidays."],
    },
    {
      n: 93,
      slug: "addition-contrast",
      title: L("Addition and contrast", "Додавання та протиставлення"),
      groups: [
        {
          title: L("Addition", "Додавання"),
          entries: [
            ["and / also / too", "the most common ways to add information", "і / також / теж"],
            ["as well", "too (at the end of a sentence)", "також"],
            ["as well as", "and also (+ noun or -ing)", "а також, крім того"],
            ["besides", "in addition (also: and a further reason)", "до того ж, крім того"],
            ["in addition", "also (formal)", "крім того (офіц.)"],
            ["furthermore / moreover", "also (very formal, in writing)", "до того ж, більше того"],
          ],
        },
        {
          title: L("Contrast", "Протиставлення"),
          entries: [
            ["but", "used to show a contrast", "але"],
            ["although / though", "it's true that…, but", "хоча", "Although it was late, we went for a walk."],
            ["even though", "a stronger although", "навіть якщо, хоча"],
            ["however", "but (at the start of a sentence, with a comma)", "однак, проте"],
            ["despite / in spite of", "not stopped by (+ noun or -ing)", "незважаючи на", "We enjoyed it despite the rain."],
            ["while / whereas", "comparing two different facts", "тоді як", "I like tea, whereas my wife prefers coffee."],
            ["on the other hand", "introducing the opposite point", "з іншого боку"],
            ["yet", "but, surprisingly", "проте, однак"],
          ],
        },
      ],
      gaps: [
        "He plays the guitar, and he sings [[as]] well.",
        "[[Although]] it was raining, we went to the beach.",
        "We had a great time [[despite]] the bad weather.",
        "The hotel was expensive. [[However]], the rooms were lovely.",
        "My brother loves sport, [[whereas]] I prefer reading.",
        "She speaks French [[as]] well as German.",
      ],
      pick: ["We went out in [[*spite/despite]] of the storm.", "[[*Despite/Although]] being tired, he finished the race.", "The job is well paid. On the other [[*hand/side]], the hours are long."],
    },
    {
      n: 94,
      slug: "reason-purpose-result-condition",
      title: L("Reason, purpose, result, condition", "Причина, мета, наслідок, умова"),
      groups: [
        {
          title: L("Reason", "Причина"),
          entries: [
            ["because", "for the reason that", "тому що"],
            ["because of", "as a result of (+ noun)", "через", "The match was cancelled because of the rain."],
            ["as / since", "because (often at the start of a sentence)", "оскільки"],
            ["due to", "because of (more formal)", "через, завдяки (офіц.)"],
          ],
        },
        {
          title: L("Purpose", "Мета"),
          entries: [
            ["to / in order to", "with the purpose of (+ verb)", "щоб", "I went out to buy some milk."],
            ["so (that)", "with the purpose that (+ clause)", "щоб, для того щоб", "I left early so that I wouldn't be late."],
            ["for", "with the purpose of (+ noun)", "для, по", "I went out for some milk."],
          ],
        },
        {
          title: L("Result", "Наслідок"),
          entries: [
            ["so", "and that is why", "тому, тож", "It was cold, so I stayed in."],
            ["therefore", "so (formal)", "отже, тому"],
            ["as a result", "because of this", "у результаті"],
            ["so … that", "so + adjective + that", "такий … що", "It was so hot that we couldn't sleep."],
            ["such a … that", "such a + adjective + noun + that", "такий … що", "It was such a good film that I saw it twice."],
          ],
        },
        {
          title: L("Condition", "Умова"),
          entries: [
            ["if", "on the condition that", "якщо"],
            ["unless", "if not", "якщо не", "We'll go unless it rains."],
            ["as long as / provided (that)", "only if", "за умови, що"],
            ["in case", "because something might happen", "на випадок, якщо", "Take an umbrella in case it rains."],
          ],
        },
      ],
      gaps: [
        "The flight was delayed [[because]] of the fog.",
        "I'm saving money [[to]] buy a new bike.",
        "It was [[so]] cold that the lake froze.",
        "It was [[such]] a long journey that we stopped twice.",
        "You can't come in [[unless]] you have a ticket.",
        "Take some money with you in [[case]] you need a taxi.",
      ],
      pick: ["I stayed at home [[*because of/because]] the storm.", "I went to the shop [[*to buy/for buy]] some eggs.", "You can borrow my car as [[*long/soon]] as you drive carefully."],
    },
  ],
  overToYou: {
    instructions: L("Write a short story or a for-and-against paragraph.", "Напишіть коротку історію або абзац «за і проти»."),
    brief:
      "Either tell the story of a journey that went wrong, or give the advantages and disadvantages of working from home. Link your ideas with time words (as soon as, while, eventually), addition and contrast (as well as, although, however) and reason, purpose and result (because of, so that, so … that). Use at least six from units 92–94.\n\nWrite 80–160 words.",
    model:
      "Working from home has many advantages. Firstly, you don't waste time travelling, so you can start work as soon as you wake up. In addition, you can organise your day so that you have time for exercise as well as family. However, there are disadvantages too. Although it's comfortable, some people feel lonely because of the lack of contact with colleagues. Furthermore, it can be so quiet at home that you work too long, and as a result you never really stop. In my opinion, the best solution is to work at home two days a week, whereas the rest of the week should be spent in the office.",
  },
};
