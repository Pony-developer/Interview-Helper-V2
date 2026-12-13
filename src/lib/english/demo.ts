import type { EnglishSpecInput } from "./spec";

/**
 * One short section of every playground, for the dev showcase (/dev/english) and the tests. Not course
 * content: the course's exercises are written per unit.
 */
export const englishDemo: EnglishSpecInput = {
  sections: [
    {
      id: "cloze",
      kind: "cloze",
      layout: "letter",
      instructions: { en: "Put the verbs in brackets into the present simple or the present continuous.", uk: "Поставте дієслова в дужках у present simple або present continuous." },
      text: "Dear Sam,\n\nGreetings from Lisbon! I [[='m writing]] (write) this on the hotel balcony. The sun [[is shining|'s shining::shine]] and the city [[looks::look]] beautiful. We usually [[get up::get up]] early, but today we [[are taking|'re taking::take]] it easy.\n\nSee you soon,\nAnna",
    },
    {
      id: "bank",
      kind: "word-bank",
      layout: "lines",
      reuse: true,
      instructions: { en: "Fill in for or since.", uk: "Вставте for або since." },
      text: "I have lived here [[since]] 2019.\nWe have been waiting [[for]] two hours.\nShe hasn't called [[since]] Monday.",
    },
    {
      id: "pick",
      kind: "pick-word",
      layout: "lines",
      instructions: { en: "Choose the correct tense.", uk: "Оберіть правильний час." },
      text: "Tom and I are old friends. We [[know/*have known]] each other for ten years.\nListen! Somebody [[*is knocking/knocks]] at the door.",
    },
    {
      id: "choice",
      kind: "multiple-choice",
      instructions: { en: "Choose the correct answer.", uk: "Оберіть правильну відповідь." },
      items: [
        { prompt: "'Where's Mia?' 'She ___ to the shops. She'll be back soon.'", options: ["has been", "has gone", "goes"], answer: 1 },
        { prompt: "'Is the kettle on?' 'Yes, the water ___.'", options: ["boils", "is boiling", "has boiled"], answer: 1 },
      ],
    },
    {
      id: "sort",
      kind: "sort",
      instructions: { en: "Put the verbs into the right group and write the third person singular.", uk: "Розподіліть дієслова за групами й напишіть форму третьої особи однини." },
      groups: [
        { id: "s", label: "+ s" },
        { id: "es", label: "+ es" },
        { id: "ies", label: "y → ies" },
      ],
      items: [
        { text: "watch", group: "es", form: ["watches"] },
        { text: "carry", group: "ies", form: ["carries"] },
        { text: "enjoy", group: "s", form: ["enjoys"] },
        { text: "fix", group: "es", form: ["fixes"] },
      ],
    },
    {
      id: "table",
      kind: "table",
      instructions: { en: "Complete the table of irregular verbs.", uk: "Заповніть таблицю неправильних дієслів." },
      columns: ["Infinitive", "Past simple", "Past participle"],
      rows: [
        ["go", "[[=went]]", "[[=gone]]"],
        ["write", "[[wrote]]", "[[written]]"],
        ["[[choose]]", "chose", "[[chosen]]"],
      ],
    },
    {
      id: "prompts",
      kind: "prompts",
      instructions: { en: "Look at Dan's diary and say what he usually does.", uk: "Подивіться на щоденник Дена й скажіть, що він зазвичай робить." },
      example: "Dan usually gets up at 7.",
      card: { title: "Dan's week", columns: ["How often", "What"], rows: [["always", "cycle to work"], ["never", "eat breakfast"]] },
      items: [
        { prompt: "always / cycle to work", answers: ["Dan always cycles to work", "He always cycles to work"] },
        { prompt: "never / eat breakfast", answers: ["Dan never eats breakfast", "He never eats breakfast"] },
      ],
    },
    {
      id: "unscramble",
      kind: "unscramble",
      instructions: { en: "Put the words in the right order to make questions.", uk: "Розставте слова в правильному порядку, щоб утворити запитання." },
      items: [
        { words: ["How", "long", "have", "you", "lived", "here?"] },
        { words: ["Do", "you", "know", "where", "the", "station", "is?"] },
      ],
    },
    {
      id: "insert",
      kind: "insert-word",
      instructions: { en: "Put the word in brackets in the right place.", uk: "Поставте слово в дужках у правильне місце." },
      items: [
        { sentence: "I go to the gym on Fridays.", word: "usually", positions: [1] },
        { sentence: "Have you finished your homework?", word: "already", positions: [2] },
      ],
    },
    {
      id: "errors",
      kind: "find-error",
      instructions: { en: "Find and correct the mistakes. Some sentences are correct.", uk: "Знайдіть і виправте помилки. Деякі речення правильні." },
      items: [
        { sentence: "I am knowing the answer.", answers: ["I know the answer."] },
        { sentence: "She has lived here since 2010." },
      ],
    },
    {
      id: "rewrite",
      kind: "rewrite",
      instructions: { en: "Turn the sentences into reported speech.", uk: "Перетворіть речення на непряму мову." },
      items: [
        { source: "'Where do you live?' she asked me.", lead: "She asked me ___.", answers: ["where I lived"] },
        { source: "'Don't touch the cable,' he told us.", answers: ["He told us not to touch the cable."] },
      ],
    },
    {
      id: "keyword",
      kind: "key-word",
      instructions: { en: "Complete the second sentence so that it means the same as the first. Use two to five words, including the word given.", uk: "Доповніть друге речення так, щоб воно мало те саме значення. Використайте від двох до п'яти слів, включно з даним словом." },
      items: [
        { source: "I've never seen such a long film.", keyword: "ever", before: "It's the longest film", after: ".", answers: ["I have ever seen", "I've ever seen"] },
        { source: "They started building the bridge two years ago.", keyword: "been", before: "They", after: "the bridge for two years.", answers: ["have been building"] },
      ],
    },
    {
      id: "match",
      kind: "match",
      instructions: { en: "Match the phrasal verbs with their meanings.", uk: "Доберіть до фразових дієслів їхні значення." },
      pairs: [
        { left: "break down", right: "stop working" },
        { left: "break out", right: "begin suddenly" },
        { left: "break up", right: "stop for the holidays" },
      ],
      extra: ["enter by force"],
    },
    {
      id: "dialogue",
      kind: "dialogue",
      instructions: { en: "Listen to A and answer as B, using the cues.", uk: "Послухайте A й дайте відповідь як B за підказками." },
      roles: ["A", "B"],
      turns: [
        { role: 0, text: "The room is freezing. Have you turned on the heating?" },
        { role: 1, cue: "(No / not turn it on yet)", answers: ["No, I haven't turned it on yet", "No, I have not turned it on yet"] },
        { role: 0, text: "Well, could you do it now, please?" },
        { role: 1, cue: "(Of course / do it now)", answers: ["Of course, I'll do it now", "Of course, I will do it now"] },
      ],
    },
    {
      id: "dictation",
      kind: "dictation",
      instructions: { en: "Listen and write the sentences.", uk: "Послухайте й запишіть речення." },
      items: [{ text: "She has been working here for twenty years." }, { text: "Water boils at one hundred degrees." }],
    },
    {
      id: "writing",
      kind: "writing",
      instructions: { en: "Write a short note to a friend about how your town is changing.", uk: "Напишіть коротку записку другові про те, як змінюється ваше місто." },
      brief: "Use the present continuous for changes that are happening now, and the present perfect for changes that have already happened.\n\nWrite 40–80 words.",
      minWords: 40,
      maxWords: 80,
      checks: [
        { id: "continuous", label: { en: "a change in progress (present continuous): is/are + -ing", uk: "зміна, що триває (present continuous): is/are + -ing" }, pattern: "\\b(is|are|'s|'re)\\s+(\\w+ly\\s+)?\\w+ing\\b" },
        { id: "perfect", label: { en: "a finished change (present perfect): has/have + past participle", uk: "завершена зміна (present perfect): has/have + третя форма" }, pattern: "\\b(has|have|'s|'ve)\\s+(already\\s+|just\\s+)?(\\w+ed|built|grown|become|opened|closed|gone|made)\\b" },
      ],
      model: "Hi Jo! My town is changing fast. They are building a new bridge over the river, and more people are cycling to work. The old cinema has closed, but a big library has opened in the square. Rents are going up too, so some of my friends have moved to the next town. Come and see it soon! Love, Kim",
    },
  ],
};
