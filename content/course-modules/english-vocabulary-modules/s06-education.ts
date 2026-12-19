import { L, type VocabSection } from "./shared";

export const education: VocabSection = {
  slug: "education",
  title: L("Education and study", "Освіта та навчання"),
  units: [
    {
      n: 31,
      slug: "classroom-language",
      title: L("Classroom language", "Мова класу"),
      groups: [
        {
          title: L("Equipment", "Обладнання"),
          entries: [
            ["whiteboard", "a white board you write on with special pens", "дошка (біла)"],
            ["marker", "a thick pen for writing on a whiteboard", "маркер"],
            ["projector", "a machine that shows images on a screen", "проєктор"],
            ["headphones", "small speakers you wear on your ears", "навушники"],
            ["handout", "a sheet of paper a teacher gives to students", "роздатковий матеріал"],
            ["file", "a cover or box for keeping papers", "папка"],
            ["sharpener", "a tool to make a pencil sharp", "точилка"],
          ],
        },
        {
          title: L("Classroom activities", "Дії на уроці"),
          entries: [
            ["hand out", "give something to each person in a group", "роздавати", "The teacher handed out the tests."],
            ["fill in", "write information in the spaces", "заповнювати", "Fill in the gaps with the right word."],
            ["work in pairs", "work with one other student", "працювати в парах"],
            ["take notes", "write down important points", "конспектувати"],
            ["hand in", "give your work to the teacher", "здавати (роботу)", "Hand in your homework by Friday."],
            ["look up", "find information in a dictionary or online", "шукати (інформацію)"],
            ["How do you spell…?", "a question about the letters of a word", "Як пишеться…?"],
            ["What's the difference between…?", "a question about how two things are not the same", "Яка різниця між…?"],
            ["Could you say that again?", "a request to repeat", "Чи могли б ви повторити?"],
          ],
        },
      ],
      gaps: [
        "Please [[hand]] in your essays at the end of the lesson.",
        "The teacher [[handed]] out a list of new words.",
        "Fill [[in]] the form with your name and address.",
        "Can you turn on the [[projector]]? I want to show some photos.",
        "Listen carefully and take [[notes]].",
        "Now work in [[pairs]] and ask each other the questions.",
      ],
      pick: ["What's the [[*difference/different]] between 'look' and 'watch'?", "How do you [[*spell/write out]] 'necessary'?"],
    },
    {
      n: 32,
      slug: "school-education",
      title: L("School education", "Шкільна освіта"),
      groups: [
        {
          title: L("Schools", "Школи"),
          entries: [
            ["nursery school", "a school for children aged 2–5", "дитячий садок"],
            ["primary school", "a school for children aged about 5–11", "початкова школа"],
            ["secondary school", "a school for children aged about 11–18", "середня школа"],
            ["state school", "a school paid for by the government", "державна школа"],
            ["private school", "a school that parents pay for", "приватна школа"],
            ["pupil", "a child at school", "учень"],
            ["head teacher", "the teacher in charge of a school", "директор школи"],
          ],
        },
        {
          title: L("The timetable and rules", "Розклад і правила"),
          entries: [
            ["subject", "something you study, like maths or history", "предмет"],
            ["term", "one of the parts of the school year", "семестр, чверть", "The autumn term starts in September."],
            ["break", "a short time between lessons", "перерва"],
            ["uniform", "special clothes all pupils wear", "форма"],
            ["be allowed to", "have permission to", "мати дозвіл", "We weren't allowed to use phones in class."],
            ["punish", "make someone suffer because they did wrong", "карати"],
            ["get into trouble", "be told off for doing something wrong", "потрапити в халепу"],
            ["play truant", "stay away from school without permission", "прогулювати уроки"],
            ["take an exam", "do an exam", "складати іспит"],
            ["leave school", "finish school", "закінчити школу"],
          ],
        },
      ],
      gaps: [
        "My favourite [[subject]] at school was geography.",
        "At my school we had to wear a dark blue [[uniform]].",
        "We had a twenty-minute [[break]] at eleven o'clock.",
        "Children start [[primary]] school at the age of six.",
        "We weren't [[allowed]] to leave the school at lunchtime.",
        "He was [[punished]] for fighting in the playground.",
      ],
      pick: ["There are three [[*terms/periods]] in the British school year.", "She [[*took/made]] her final exams last June."],
    },
    {
      n: 33,
      slug: "studying-exams",
      title: L("Studying English and taking exams", "Вивчення англійської та іспити"),
      groups: [
        {
          title: L("Learning a language", "Вивчення мови"),
          entries: [
            ["fluent", "able to speak a language easily and well", "вільний (про мову)", "She speaks fluent English."],
            ["accurate", "correct, without mistakes", "точний"],
            ["make mistakes", "say or write something wrong", "робити помилки"],
            ["improve", "get better; make something better", "покращувати(ся)", "My writing has improved a lot."],
            ["pick up", "learn without studying", "підхопити, навчитися мимохідь", "I picked up some Italian on holiday."],
            ["brush up (on)", "improve something you learned before", "освіжити (знання)"],
            ["memorise", "learn so you remember exactly", "запам'ятовувати напам'ять"],
          ],
        },
        {
          title: L("Exams", "Іспити"),
          entries: [
            ["take / do / sit an exam", "do an exam", "складати іспит"],
            ["pass", "get the result you need in an exam", "скласти (успішно)"],
            ["fail", "not pass", "провалити"],
            ["retake", "do an exam again", "перескладати"],
            ["revise (for)", "study again before an exam", "готуватися (до іспиту)", "I'm revising for my history exam."],
            ["mark", "a number or letter that shows how good your work is", "оцінка, бал"],
            ["cheat", "do something dishonest to pass", "списувати, шахраювати"],
            ["certificate", "an official paper that shows you passed", "сертифікат"],
          ],
        },
      ],
      gaps: [
        "After a year in London, he was [[fluent]] in English.",
        "Don't worry if you make [[mistakes]] — that's how you learn.",
        "I [[picked]] up a little Spanish while I was travelling.",
        "She [[passed]] all her exams with excellent marks.",
        "He [[failed]] his driving test, so he has to take it again.",
        "I need to [[brush]] up on my French before the trip.",
      ],
      pick: ["I'm going to [[*take/pass]] the exam next week — I hope I pass.", "She got a very good [[*mark/note]] for her essay."],
    },
    {
      n: 34,
      slug: "university-education",
      title: L("University education", "Університетська освіта"),
      groups: [
        {
          title: L("At university", "В університеті"),
          entries: [
            ["apply (for / to)", "ask officially for a place or job", "подавати заяву, вступати", "She applied to three universities."],
            ["degree", "the qualification you get after university", "ступінь, диплом", "He has a degree in economics."],
            ["undergraduate", "a student studying for a first degree", "студент бакалаврату"],
            ["graduate", "a person with a degree; finish a degree", "випускник; закінчити ВНЗ"],
            ["lecture", "a talk to many students on a subject", "лекція"],
            ["lecturer", "a person who teaches at a university", "викладач"],
            ["seminar", "a class where a small group discusses a subject", "семінар"],
            ["tutor", "a teacher who works with one student or a small group", "наставник, куратор"],
            ["campus", "the land and buildings of a university", "кампус, студмістечко"],
            ["tuition fees", "money paid for teaching", "плата за навчання"],
            ["grant", "money given to a student that you don't pay back", "стипендія, грант"],
            ["student loan", "money a student borrows to pay for university", "студентський кредит"],
          ],
        },
        {
          title: L("Postgraduate study", "Післядипломна освіта"),
          entries: [
            ["master's (degree)", "a second, higher degree", "магістерський ступінь"],
            ["PhD", "the highest degree, for research", "ступінь доктора філософії"],
            ["research", "careful study to discover new facts", "дослідження"],
            ["thesis", "a long piece of writing for a higher degree", "дисертація, дипломна робота"],
            ["do a course", "study a subject for a period", "пройти курс"],
          ],
        },
      ],
      gaps: [
        "She has a [[degree]] in chemistry from Kyiv University.",
        "He [[graduated]] in 2022 and started work straight away.",
        "Our [[lecturer]] spoke for two hours without stopping.",
        "Most students live on [[campus]] in their first year.",
        "He's doing [[research]] into climate change for his PhD.",
        "I [[applied]] for a place at three universities.",
      ],
      pick: ["We had a [[*lecture/lesson]] with 200 students in the main hall.", "She's writing her [[*thesis/theme]] on Ukrainian history."],
    },
  ],
  overToYou: {
    instructions: L("Write about your education.", "Напишіть про свою освіту."),
    brief:
      "What was your school like? What subjects did you like? Did you go to university? How are you learning English, and which exams have you taken? Use at least six words from units 31–34.\n\nWrite 80–160 words.",
    model:
      "I went to a state primary school and then to a big secondary school near my home. We didn't have a uniform, but we weren't allowed to use phones in class. My favourite subject was history, and I usually got good marks. After I left school, I applied to university and did a degree in economics. Some lectures were boring, but the seminars were great because we discussed real problems. Now I'm trying to improve my English. I take notes on new words, memorise useful phrases and brush up on grammar before exams. I passed my first certificate last year, and I hope to become fluent.",
  },
};
