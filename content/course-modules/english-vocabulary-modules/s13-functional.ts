import { L, type VocabSection } from "./shared";

export const functional: VocabSection = {
  slug: "functional-language",
  title: L("Functional language", "Функціональна мова"),
  units: [
    {
      n: 65,
      slug: "apologies-excuses-thanks",
      title: L("Apologies, excuses and thanks", "Вибачення, виправдання та подяки"),
      groups: [
        {
          title: L("Apologies and replies", "Вибачення та відповіді"),
          entries: [
            ["Sorry.", "a short apology", "Вибачте."],
            ["I'm terribly sorry.", "a strong apology", "Мені страшенно шкода."],
            ["I apologise.", "a formal apology", "Перепрошую. (офіц.)"],
            ["Excuse me.", "said before you interrupt or pass someone", "Перепрошую. (щоб звернутися чи пройти)"],
            ["Pardon? / Sorry?", "please say that again", "Перепрошую? (не почув)"],
            ["That's all right. / Don't worry.", "replies to an apology", "Нічого страшного."],
            ["Never mind.", "it isn't important", "Не зважайте."],
            ["It doesn't matter.", "it isn't a problem", "Це не має значення."],
          ],
        },
        {
          title: L("Excuses", "Виправдання"),
          entries: [
            ["excuse", "a reason you give for something bad you did", "виправдання, відмовка"],
            ["make an excuse", "give a reason, often not true", "вигадати відмовку"],
            ["I didn't mean to.", "it was an accident", "Я не навмисно."],
            ["I got held up.", "I was delayed", "Мене затримали."],
            ["It won't happen again.", "a promise after an apology", "Таке більше не повториться."],
          ],
        },
        {
          title: L("Thanks and replies", "Подяки та відповіді"),
          entries: [
            ["Thanks a lot.", "an informal thank you", "Дуже дякую."],
            ["I really appreciate it.", "I'm very grateful", "Я дуже ціную це."],
            ["That's very kind of you.", "a polite thank you", "Це дуже люб'язно з вашого боку."],
            ["You're welcome.", "a reply to thanks", "Прошу. / Нема за що."],
            ["Don't mention it.", "a reply to thanks", "Не варто дякувати."],
            ["No problem.", "an informal reply to thanks", "Без проблем."],
          ],
        },
      ],
      gaps: [
        "[[Excuse]] me, is this seat free?",
        "I'm sorry I'm late — I got [[held]] up in traffic.",
        "'Sorry I broke your cup.' 'Never [[mind]] — it was an old one.'",
        "Thank you for helping me move. I really [[appreciate]] it.",
        "'Thanks for the lift.' 'Don't [[mention]] it.'",
        "I'm sorry I shouted. It won't [[happen]] again.",
      ],
      pick: ["'Thank you!' 'You're [[*welcome/please]].'", "Sorry, I didn't [[*mean/want]] to hurt you."],
    },
    {
      n: 66,
      slug: "requests-permission-suggestions",
      title: L("Requests, permission and suggestions", "Прохання, дозвіл і пропозиції"),
      groups: [
        {
          title: L("Requests", "Прохання"),
          entries: [
            ["Can you…? / Could you…?", "ask someone to do something", "Можете…? / Чи не могли б ви…?"],
            ["Would you mind (+ -ing)…?", "a polite request", "Ви не заперечуєте, якщо…?", "Would you mind closing the window?"],
            ["I was wondering if you could…", "a very polite request", "Цікаво, чи не могли б ви…"],
            ["Sure. / Of course.", "yes to a request", "Звісно."],
            ["I'm afraid I can't.", "a polite no", "На жаль, не можу."],
          ],
        },
        {
          title: L("Asking permission", "Як просити дозволу"),
          entries: [
            ["Can I…? / Could I…?", "ask if you may do something", "Можна мені…?"],
            ["Do you mind if I…?", "a polite way to ask permission", "Ви не проти, якщо я…?", "Do you mind if I open the window?"],
            ["Is it OK if I…?", "an informal way to ask permission", "Нічого, якщо я…?"],
            ["Go ahead.", "yes, do it", "Будь ласка, прошу."],
            ["Help yourself.", "take what you want", "Пригощайтеся."],
          ],
        },
        {
          title: L("Suggestions", "Пропозиції"),
          entries: [
            ["Let's…", "a suggestion that includes you", "Давай(те)…"],
            ["Why don't we…?", "a suggestion", "Чому б нам не…?"],
            ["How about (+ -ing)…?", "a suggestion", "Як щодо…?", "How about going to the cinema?"],
            ["Shall we…?", "a suggestion as a question", "Може, нам…?"],
            ["That's a good idea.", "agree with a suggestion", "Гарна ідея."],
            ["I'd rather not.", "politely say no to a suggestion", "Я б волів (воліла) не робити цього."],
          ],
        },
      ],
      gaps: [
        "Would you [[mind]] turning the music down, please?",
        "'Can I use your phone?' 'Sure, go [[ahead]].'",
        "How about [[going]] for a walk after lunch?",
        "'There's coffee on the table.' 'Thanks.' 'Help [[yourself]].'",
        "[[Why]] don't we eat out tonight?",
        "I'm [[afraid]] I can't help you this weekend.",
      ],
      pick: ["Do you mind if I [[*sit/sitting]] here?", "Would you mind [[*waiting/to wait]] a moment?", "[[*Shall/Will]] we go?"],
    },
    {
      n: 67,
      slug: "opinions-agreeing-disagreeing",
      title: L("Opinions, agreeing and disagreeing", "Думки, згода та незгода"),
      groups: [
        {
          title: L("Asking and giving opinions", "Як питати й висловлювати думку"),
          entries: [
            ["What do you think of / about…?", "ask for an opinion", "Що ви думаєте про…?"],
            ["What's your opinion of…?", "ask for an opinion (more formal)", "Яка ваша думка щодо…?"],
            ["In my opinion…", "introduce your opinion", "На мою думку…"],
            ["Personally, I think…", "introduce your own opinion", "Особисто я вважаю…"],
            ["As far as I'm concerned…", "introduce your opinion strongly", "Як на мене…"],
            ["According to…", "give someone else's opinion", "За словами…, згідно з…", "According to the doctor, I should rest."],
          ],
        },
        {
          title: L("Agreeing and disagreeing", "Згода та незгода"),
          entries: [
            ["I agree (with you).", "I have the same opinion", "Я згоден (згодна)."],
            ["Absolutely. / Exactly.", "I completely agree", "Цілком. / Саме так."],
            ["That's true.", "I agree with that fact", "Це правда."],
            ["I'm not sure about that.", "I partly disagree", "Я в цьому не впевнений."],
            ["I don't agree.", "I have a different opinion", "Я не згоден (згодна)."],
            ["I see what you mean, but…", "a polite way to disagree", "Розумію, що ви маєте на увазі, але…"],
            ["I'm totally against…", "a strong opinion against something", "Я категорично проти…"],
            ["I'm in favour of…", "I support…", "Я за…"],
          ],
        },
      ],
      gaps: [
        "What do you [[think]] of the new manager?",
        "In my [[opinion]], the film was too long.",
        "[[According]] to the weather forecast, it'll rain tomorrow.",
        "I see what you [[mean]], but I still think it's too expensive.",
        "I'm in [[favour]] of a four-day working week.",
        "'This city needs more bike lanes.' 'Absolutely. I [[agree]].'",
      ],
      pick: ["I [[*agree/am agree]] with you.", "[[*In my opinion/According to me]], we should wait."],
    },
    {
      n: 68,
      slug: "likes-dislikes-preferences",
      title: L("Likes, dislikes, attitudes and preferences", "Уподобання, ставлення та переваги"),
      groups: [
        {
          title: L("Likes and dislikes", "Що подобається і що ні"),
          entries: [
            ["be fond of", "like something or someone a lot", "любити, мати прихильність до", "I'm very fond of my aunt."],
            ["be keen on", "like and be interested in", "захоплюватися"],
            ["adore", "like very much", "обожнювати"],
            ["can't stand", "hate", "терпіти не можу", "I can't stand waiting in queues."],
            ["dislike", "not like", "не любити"],
            ["loathe", "hate very much", "ненавидіти"],
            ["it's not my cup of tea", "it isn't the kind of thing I like", "це не моє"],
          ],
        },
        {
          title: L("Attitudes and interests", "Ставлення та інтереси"),
          entries: [
            ["be interested in", "want to know more about", "цікавитися"],
            ["be fascinated by", "find something extremely interesting", "бути зачарованим"],
            ["be crazy about", "love something very much (informal)", "божеволіти від"],
            ["look forward to", "feel happy about something that will happen", "з нетерпінням чекати", "I'm looking forward to the holidays."],
            ["get bored with", "lose interest in", "занудьгувати від"],
          ],
        },
        {
          title: L("Preferences", "Переваги"),
          entries: [
            ["prefer (A to B)", "like A more than B", "віддавати перевагу (A перед B)", "I prefer tea to coffee."],
            ["would rather", "would prefer", "волів би", "I'd rather stay at home tonight."],
            ["I don't mind.", "either is OK for me", "Мені однаково."],
            ["It's up to you.", "you decide", "Вирішуй(те) ви."],
          ],
        },
      ],
      gaps: [
        "I can't [[stand]] people who talk loudly on their phones.",
        "She's very [[keen]] on photography.",
        "I [[prefer]] cycling to running.",
        "I'd [[rather]] go to the beach than the museum.",
        "We're really looking [[forward]] to seeing you.",
        "Opera isn't really my cup of [[tea]].",
      ],
      pick: ["'Pizza or pasta?' 'I don't [[*mind/care of]].'", "He's [[*interested in/interesting in]] history.", "I'm looking forward to [[*meeting/meet]] you."],
    },
    {
      n: 69,
      slug: "greetings-farewells-expressions",
      title: L("Greetings, farewells and special expressions", "Привітання, прощання та особливі вирази"),
      groups: [
        {
          title: L("Greetings and introductions", "Привітання та знайомство"),
          entries: [
            ["How do you do?", "a formal greeting when you meet someone for the first time", "Добрий день. (при знайомстві, офіц.)"],
            ["Nice to meet you.", "said when you meet someone new", "Приємно познайомитися."],
            ["How are you doing? / How's it going?", "informal ways to ask how someone is", "Як справи?"],
            ["Not bad.", "an informal reply: I'm OK", "Непогано."],
            ["Long time no see!", "I haven't seen you for a long time (informal)", "Скільки літ, скільки зим!"],
            ["introduce", "tell people each other's names", "знайомити, представляти", "Let me introduce you to my wife."],
          ],
        },
        {
          title: L("Farewells", "Прощання"),
          entries: [
            ["See you later / soon.", "an informal goodbye", "До зустрічі."],
            ["Take care.", "an informal, friendly goodbye", "Бережи себе."],
            ["Have a nice day / weekend.", "a friendly wish when you leave", "Гарного дня / вихідних."],
            ["Keep in touch.", "let's stay in contact", "Не зникай."],
            ["Say hello to… for me.", "give my greetings to…", "Передавай привіт…"],
          ],
        },
        {
          title: L("Special expressions", "Особливі вирази"),
          entries: [
            ["Congratulations!", "said when someone has done well or has good news", "Вітаю!"],
            ["Good luck!", "I hope it goes well", "Удачі!"],
            ["Cheers!", "said when you drink together; informal thanks", "Будьмо! / Дякую!"],
            ["Bless you!", "said when someone sneezes", "Будь здоровий!"],
            ["Happy birthday!", "said on someone's birthday", "З днем народження!"],
            ["Well done!", "you did that well", "Молодець!"],
            ["What a shame!", "that's sad or disappointing", "Як шкода!"],
          ],
        },
      ],
      gaps: [
        "Hi Sam! Long time no [[see]]! How are you?",
        "Let me [[introduce]] you to my colleague, Maria.",
        "Goodbye, and [[take]] care!",
        "You passed your driving test? [[Congratulations]]!",
        "'Atchoo!' '[[Bless]] you!'",
        "Please say [[hello]] to your parents for me.",
      ],
      pick: ["'How do you do?' '[[*How do you do?/I'm fine, thanks.]]'", "'I didn't get the job.' 'Oh, what a [[*shame/shy]]!'"],
    },
  ],
  overToYou: {
    instructions: L("Write a dialogue about planning a weekend with a friend.", "Напишіть діалог про планування вихідних із другом."),
    brief:
      "Greet your friend, make suggestions, give and ask for opinions, say what you like and prefer, make a polite request and thank them. Write it as a dialogue (A: … B: …). Use at least six phrases from units 65–69.\n\nWrite 80–160 words.",
    model:
      "A: Hi Max! Long time no see. How's it going?\nB: Not bad, thanks. Listen, why don't we do something this weekend?\nA: Good idea. How about going to the new art museum?\nB: I'm not sure about that. Museums aren't really my cup of tea. I'd rather go hiking.\nA: OK, I see what you mean, but the forecast says it'll rain. What do you think of the cinema?\nB: That's a good idea. I'm keen on science fiction, and the new film has great reviews.\nA: Great. Would you mind booking the tickets? My phone is broken.\nB: No problem.\nA: Thanks a lot, I really appreciate it. See you on Saturday!",
  },
};
