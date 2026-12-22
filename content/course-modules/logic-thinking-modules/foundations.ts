import { lecture, module_, practice, quiz } from "./shared";

export const foundations = module_("thinking-precisely", "Thinking precisely", [
  lecture("welcome", "Why programmers need logic"),
  lecture("statements", "Statements: what can be true or false"),
  practice("statements-practice", "Practice: statements, facts and claims", [
    {
      kind: "sort",
      instructions: "Is it a statement: something that is true or false?",
      groups: [
        { id: "yes", label: "A statement" },
        { id: "open", label: "Open: depends on a variable" },
        { id: "no", label: "Not a statement" },
      ],
      items: [
        { text: "The number 91 is prime.", group: "yes", why: "It's false (7 · 13), and false statements are statements." },
        { text: "Restart the server.", group: "no", why: "A command can be obeyed, not true." },
        { text: "`n % 2 === 0`", group: "open", why: "It needs a value of `n`." },
        { text: "Every even number greater than 2 is the sum of two primes.", group: "yes", why: "Nobody has proved it, but it's true or false all the same." },
        { text: "Why is the build red?", group: "no" },
        { text: "The user has more than `limit` orders.", group: "open", why: "It depends on `limit` (and on which user)." },
        { text: "0 is greater than -1.", group: "yes" },
      ],
    },
    {
      kind: "sort",
      instructions: "A bug report mixes several kinds of sentences. Sort them.",
      groups: [
        { id: "fact", label: "Observation" },
        { id: "claim", label: "Conclusion" },
        { id: "req", label: "Requirement" },
        { id: "opinion", label: "Opinion" },
      ],
      items: [
        { text: "At 14:02 the request `GET /cart` returned 500.", group: "fact" },
        { text: "The new cache is the cause.", group: "claim", why: "Nobody has seen the cause; somebody has inferred it." },
        { text: "The cart must open for signed-out visitors too.", group: "req" },
        { text: "The log contains 312 lines with “connection refused”.", group: "fact" },
        { text: "The cart code is a mess.", group: "opinion" },
        { text: "The payment service was down between 14:00 and 14:05.", group: "claim", why: "The observation was “connection refused”. A network problem would look the same." },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose the best way to split the sentence into atoms.",
      items: [
        {
          prompt: "“Guests who haven't accepted the terms can't download files.”",
          options: ["G: guests who haven't accepted the terms; D: can't download", "G: is a guest; A: has accepted the terms; D: can download files", "N: isn't signed in; T: hasn't accepted the terms; X: can't download files", "S: the whole sentence"],
          answer: 1,
          why: "Positive and independent atoms. The negations go into the formula: `G && !A -> !D`.",
        },
        {
          prompt: "Which of these can be checked by a program as it stands?",
          options: ["The page loads fast.", "95% of page loads in the last hour took less than 2 seconds.", "Users like the new page.", "The new page is simpler."],
          answer: 1,
          why: "It names the quantity, the threshold, the share and the period.",
        },
      ],
    },
  ]),
  lecture("precise-language", "Ambiguity: when English isn't enough"),
  practice("ambiguity-practice", "Practice: find the case that separates two readings", [
    {
      kind: "formula",
      instructions: "Write the condition for a single item.",
      items: [
        { prompt: "“Show the orders from Kyiv and Lviv.” When is an order shown?", names: { kyiv: "the order is from Kyiv", lviv: "the order is from Lviv" }, answer: "kyiv || lviv", why: "“And” joins two groups; a single order is from one of them." },
        { prompt: "“Don't email users who are inactive or unsubscribed.” When do we send the email?", names: { active: "the user is active", subscribed: "the user is subscribed" }, answer: "active && subscribed" },
        { prompt: "“You can pay with a card or a voucher, but not both.” When is the choice valid?", names: { card: "a card is used", voucher: "a voucher is used" }, answer: "card ^ voucher" },
      ],
    },
    {
      kind: "assign",
      instructions: "Two people read the same sentence differently. Find a case where their readings give different results: that's the case to ask about.",
      items: [
        {
          prompt: "“Free delivery for members and orders over $50 placed before noon.”",
          vars: { member: { label: "a member" }, over50: { label: "over $50" }, morning: { label: "before noon" } },
          rules: [{ text: "The readings `member || (over50 && morning)` and `(member || over50) && morning` disagree.", f: "(member || (over50 && morning)) ^ ((member || over50) && morning)" }],
          why: "They differ only for a member who orders in the afternoon.",
        },
        {
          prompt: "“Users can comment if they are verified and have bought the product or are moderators.”",
          vars: { verified: {}, bought: {}, moderator: {} },
          rules: [{ text: "The readings `(verified && bought) || moderator` and `verified && (bought || moderator)` disagree.", f: "((verified && bought) || moderator) ^ (verified && (bought || moderator))" }],
          why: "Ask about a moderator who isn't verified.",
        },
        {
          prompt: "“The value is between 10 and 20.” One programmer includes the ends, the other doesn't.",
          vars: { x: { label: "the value", domain: [0, 30] } },
          rules: [{ text: "`10 <= x <= 20` and `10 < x < 20` disagree.", f: "(10 <= x && x <= 20) != (10 < x && x < 20)" }],
          why: "Only 10 and 20 separate them, so those are the tests to write.",
        },
      ],
    },
    {
      kind: "choice",
      instructions: "Choose every sentence that is ambiguous.",
      items: [
        {
          prompt: "Which of these requirements can be read in two ways?",
          options: ["All the checks didn't pass.", "No check passed.", "When the job calls the worker and it fails, restart it.", "If the worker returns an error, restart the job.", "Reply within 3 days."],
          answer: [0, 2, 4],
          why: "None or not all? What failed, and what to restart? Working days or calendar days, from which moment?",
        },
      ],
    },
  ]),
  quiz("foundations-quiz", "Quiz: thinking precisely", [
    ["Which of these is a statement in the logical sense?", "*The table `users` has no rows.", "Delete the empty rows.", "`rows.length > n`", "How many rows are there?"],
    ["Four cards show **A, K, 4, 7** (a letter on one side, a number on the other). Which cards can prove that “if a card has a vowel, it has an even number” is false?", "A and 4", "Only A", "*A and 7", "All four"],
    ["What does the negation “not all tests passed” guarantee?", "*At least one test failed", "Every test failed", "Exactly one test failed", "Most tests failed"],
    ["“Show users from Poland and Ukraine.” Which filter is meant for a single user?", "`country === \"PL\" && country === \"UA\"`", "*`country === \"PL\" || country === \"UA\"`", "`!(country === \"PL\" || country === \"UA\")`"],
    ["A requirement has two possible readings. What is the most useful thing to send to its author?", "Both formulas, with a question about which is right", "*A concrete case in which the readings give different results", "The reading that is easier to implement", "A request to rewrite the requirement"],
    ["Which name is the best atom for a formula?", "`isNotDisabled`", "`notReady`", "*`enabled`", "`disabledOrHidden`"],
    ["Which sentences are observations rather than conclusions? Choose all.", "*The response took 4.2 s.", "The database is slow.", "*The page shows yesterday's price.", "The cache wasn't cleared."],
    ["A field `isSubscribed` must also describe users who were never asked. What is the problem?", "Booleans can't be stored in a database", "*There are three situations and only two values", "The name should be negative", "Nothing: `false` is precise enough"],
  ]),
]);
