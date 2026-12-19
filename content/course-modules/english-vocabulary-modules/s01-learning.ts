import { L, type VocabSection } from "./shared";

export const learning: VocabSection = {
  slug: "learning",
  title: L("Learning", "Навчання"),
  units: [
    {
      n: 1,
      slug: "learning-vocabulary",
      title: L("Learning vocabulary", "Як вивчати слова"),
      intro: L(
        "Good learners have a plan. These words help you talk about how you study, and the tips in them are worth following.",
        "Хороші учні мають план. Ці слова допоможуть говорити про те, як ви навчаєтеся, а поради в них варто виконувати.",
      ),
      groups: [
        {
          title: L("A study routine", "Режим навчання"),
          entries: [
            ["routine", "something you do regularly, usually in the same way", "розпорядок, режим", "My morning routine starts with ten new words."],
            ["at least", "not less than", "щонайменше", "Study for at least twenty minutes a day."],
            ["revise", "study something again", "повторювати (матеріал)", "I revise the last unit every Sunday."],
            ["revision", "the act of studying something again", "повторення", "Short revision every day works better than one long session."],
            ["make progress", "get better at something", "робити успіхи", "She's making good progress with her English."],
            ["set a goal", "decide what you want to achieve", "ставити мету", "I set a goal of reading one article a week."],
          ],
        },
        {
          title: L("Studying a new unit", "Як опрацьовувати новий розділ"),
          entries: [
            ["aloud", "so that people can hear", "вголос", "Read the new words aloud."],
            ["silently", "without speaking", "мовчки, подумки", "Then repeat them silently in your head."],
            ["highlight", "mark words with a bright pen", "виділяти (маркером)", "I highlight the words I find difficult."],
            ["highlighter", "a pen with bright ink for marking text", "маркер, текстовидільник"],
            ["note down", "write something quickly so you don't forget it", "занотовувати", "Note down every useful phrase you hear."],
            ["rub out", "remove pencil marks", "стирати (гумкою)", "Do the exercise in pencil, then rub out your answers and try again."],
            ["rubber", "a small object for removing pencil marks (US eraser)", "гумка"],
          ],
        },
        {
          title: L("Expanding your vocabulary", "Як розширювати словниковий запас"),
          entries: [
            ["expand", "make something bigger", "розширювати", "Reading a lot will expand your vocabulary."],
            ["synonym", "a word with the same or a similar meaning", "синонім", "'Big' is a synonym of 'large'."],
            ["opposite", "a word with the completely different meaning", "протилежність, антонім", "The opposite of 'cheap' is 'expensive'."],
            ["word family", "words formed from the same root", "родина слів, гніздо слів", "Argue, argument and arguable are a word family."],
            ["familiar", "known to you; you have seen or heard it before", "знайомий", "This word looks familiar, but I can't remember what it means."],
            ["look up", "find a word in a dictionary", "шукати (у словнику)", "If you don't know a word, look it up."],
          ],
        },
      ],
      gaps: [
        "I try to study for at [[least]] half an hour every evening.",
        "Before the test, I need to [[revise]] units five to eight.",
        "When you learn a new word, say it [[aloud]] so you can hear it.",
        "Use a [[highlighter]] to mark the most important phrases.",
        "Reading English news every day helps you [[expand]] your vocabulary.",
        "\"Happy\" and \"glad\" are [[synonyms]].",
        "If you do the exercises in pencil, you can [[rub]] out the answers and do them again.",
      ],
      pick: ["I [[*revise/repeat]] my notes before every exam.", "This face looks [[*familiar/famous]] — have we met before?", "Can you [[*look up/look for]] this word in the dictionary?"],
    },
    {
      n: 2,
      slug: "vocabulary-notebook",
      title: L("Keeping a vocabulary notebook", "Словниковий зошит"),
      groups: [
        {
          title: L("What learners do", "Що роблять учні"),
          entries: [
            ["write down", "write something on paper so you have a record", "записувати", "I write down every new word with its translation."],
            ["translation", "the same word or text in another language", "переклад", "The translation of 'kitten' is 'кошеня'."],
            ["translate", "change words into another language", "перекладати", "Try not to translate every single word."],
            ["explanation", "words that tell you what something means", "пояснення", "Write a short explanation in English if you can."],
            ["mess", "a state where nothing is in order", "безлад", "My notes are a mess — I can't find anything."],
            ["untidy", "not in order, not neat", "неохайний, безладний", "His desk is always untidy."],
            ["forget", "not remember", "забувати", "I often forget new words after a week."],
          ],
        },
        {
          title: L("Tips for your notebook", "Поради для зошита"),
          entries: [
            ["tip", "a useful piece of advice", "порада", "Here's a tip: group words by topic."],
            ["topic", "a subject that you talk or write about", "тема", "I have a page for each topic: food, work, travel."],
            ["mix up", "put things together with no order; confuse two things", "переплутати, змішати", "Don't mix up 'lend' and 'borrow'."],
            ["necessary", "needed", "необхідний, потрібний", "Write a translation only if it's necessary."],
            ["unnecessary", "not needed", "непотрібний, зайвий", "Long explanations are often unnecessary."],
            ["organise", "put things in a sensible order", "упорядковувати, організовувати", "Organise your notebook by topic."],
            ["include", "make something part of a whole", "включати, додавати", "Include an example sentence for every word."],
            ["word partner", "a word that often goes with another word (a collocation)", "слово-партнер, колокація", "'Make' is a word partner of 'mistake'."],
          ],
          note: L(
            "A tip is also money you give a waiter for good service. Many words have more than one meaning: note them all.",
            "Tip — це також гроші, які дають офіціантові за гарне обслуговування. Багато слів мають кілька значень: записуйте всі.",
          ),
        },
      ],
      gaps: [
        "I [[write]] down new words on the left and their meanings on the right.",
        "Can you give me a simple [[explanation]] of this word?",
        "My notebook is a complete [[mess]]: the words are in no order at all.",
        "Here's a useful [[tip]]: always write an example sentence.",
        "Put all the food words together under one [[topic]].",
        "It isn't [[necessary]] to learn every word in the text.",
      ],
      pick: ["I always [[*mix up/mix in]] 'its' and 'it's'.", "Please [[*translate/explain]] this sentence into Ukrainian."],
    },
    {
      n: 3,
      slug: "using-a-dictionary",
      title: L("Using a dictionary", "Як користуватися словником"),
      groups: [
        {
          title: L("Kinds of dictionary", "Які бувають словники"),
          entries: [
            ["bilingual dictionary", "a dictionary that translates between two languages", "двомовний словник", "A bilingual dictionary gives you the Ukrainian word."],
            ["monolingual dictionary", "a dictionary that explains words in the same language", "тлумачний (одномовний) словник"],
            ["online dictionary", "a dictionary on the internet", "онлайн-словник", "Online dictionaries often let you hear the word."],
            ["entry", "all the information about one word in a dictionary", "словникова стаття", "The entry for 'run' is very long."],
          ],
        },
        {
          title: L("Information in a dictionary", "Інформація у словнику"),
          entries: [
            ["definition", "a sentence that explains what a word means", "визначення, дефініція", "Read the definition, then the examples."],
            ["define", "say exactly what a word means", "визначати, давати визначення", "How would you define 'friendship'?"],
            ["meaning", "what a word expresses", "значення", "'Bank' has two common meanings."],
            ["pronunciation", "how a word is said", "вимова", "Check the pronunciation of 'comfortable'."],
            ["stress", "saying one part of a word more strongly", "наголос", "In 'photographer' the stress is on the second syllable."],
            ["syllable", "a part of a word with one vowel sound", "склад", "'Holiday' has three syllables."],
            ["phonemic symbols", "special signs that show how words sound", "фонетичні (транскрипційні) символи"],
            ["informal", "used with friends, not in serious situations", "розмовний, неформальний", "'Kid' is an informal word for 'child'."],
            ["formal", "used in serious or official situations", "офіційний, формальний", "'Purchase' is more formal than 'buy'."],
            ["abbreviation", "a short form of a word", "скорочення, абревіатура", "'sth' is the abbreviation for 'something'."],
          ],
        },
        {
          title: L("Grammar in a dictionary", "Граматика у словнику"),
          entries: [
            ["countable", "a noun with a plural form, e.g. book, books", "злічуваний"],
            ["uncountable", "a noun with no plural, e.g. advice, information", "незлічуваний", "'Advice' is uncountable: you can't say 'advices'."],
            ["irregular", "not following the normal rules", "неправильний", "'Go' is an irregular verb: go, went, gone."],
          ],
        },
      ],
      gaps: [
        "I use a [[bilingual]] dictionary when I need a quick translation.",
        "The [[definition]] explains the meaning in simple English.",
        "Where's the [[stress]] in the word 'hotel'?",
        "'Banana' has three [[syllables]].",
        "'Mum' is [[informal]]; 'mother' is more neutral.",
        "'Information' is [[uncountable]], so we never say 'informations'.",
      ],
    },
    {
      n: 4,
      slug: "english-language-words",
      title: L("English language words", "Слова про англійську мову"),
      groups: [
        {
          title: L("Parts of speech", "Частини мови"),
          entries: [
            ["noun", "a word for a person, thing or idea", "іменник", "'Table' and 'happiness' are nouns."],
            ["verb", "a word for an action or state", "дієслово", "'Run' and 'seem' are verbs."],
            ["adjective", "a word that describes a noun", "прикметник", "'Tall' is an adjective."],
            ["adverb", "a word that describes how, when or where", "прислівник", "'Quickly' is an adverb."],
            ["preposition", "a word like in, on, at, under", "прийменник"],
            ["pronoun", "a word used instead of a noun: he, it, them", "займенник"],
            ["article", "a, an or the", "артикль"],
            ["phrasal verb", "a verb with a particle, e.g. give up", "фразове дієслово"],
          ],
        },
        {
          title: L("Word building", "Словотвір"),
          entries: [
            ["prefix", "letters added at the start of a word, e.g. un- in unhappy", "префікс"],
            ["suffix", "letters added at the end of a word, e.g. -ness in kindness", "суфікс"],
            ["singular", "the form for one person or thing", "однина", "'Child' is singular; 'children' is plural."],
            ["plural", "the form for more than one", "множина"],
            ["vowel", "the letters a, e, i, o, u or their sounds", "голосний (звук, літера)"],
            ["consonant", "a letter or sound that isn't a vowel", "приголосний (звук, літера)"],
          ],
        },
        {
          title: L("Punctuation", "Розділові знаки"),
          entries: [
            ["full stop", "the mark . at the end of a sentence (US period)", "крапка"],
            ["comma", "the mark ,", "кома"],
            ["question mark", "the mark ?", "знак питання"],
            ["apostrophe", "the mark ' as in don't or Tom's", "апостроф"],
            ["brackets", "the marks ( )", "дужки"],
            ["capital letter", "a big letter like A, B, C", "велика літера", "Names start with a capital letter."],
            ["hyphen", "the short line - as in well-known", "дефіс"],
          ],
        },
      ],
      gaps: [
        "'Beautiful' is an [[adjective]], and 'beautifully' is an adverb.",
        "'Un-' in 'unkind' is a [[prefix]].",
        "The [[plural]] of 'mouse' is 'mice'.",
        "Every English sentence ends with a [[full]] stop, a question mark or an exclamation mark.",
        "Days of the week always begin with a [[capital]] letter in English.",
        "In 'it's', the [[apostrophe]] shows that a letter is missing.",
      ],
      pick: ["'Give up' is a [[*phrasal verb/preposition]].", "'Happily' is an [[adjective/*adverb]]."],
    },
  ],
  overToYou: {
    instructions: L("Write about how you learn English.", "Напишіть, як ви вивчаєте англійську."),
    brief:
      "How often do you study and revise? Do you keep a vocabulary notebook, and how do you organise it? Which dictionaries do you use? Use at least six words from units 1–4.\n\nWrite 80–160 words.",
    model:
      "I study English for at least thirty minutes every evening, and I revise on Sundays. My routine is simple: I read a short article, highlight new words and note them down. My notebook was a mess at first, but now I organise it by topic, and for every word I include a translation, an example sentence and sometimes a synonym or an opposite. When I look up a word, I use a bilingual dictionary first and then a monolingual one to read the definition and check the pronunciation and stress. I still mix up some words, but I'm making progress.",
  },
};
