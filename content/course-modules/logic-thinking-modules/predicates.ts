import { js, lecture, module_, practice, quiz } from "./shared";

export const predicates = module_("predicates-and-quantifiers", "Predicates and quantifiers", [
  lecture("predicates-and-quantifiers", "Every and some"),
  practice("translate-practice", "Practice: from English to quantifiers", [
    {
      kind: "formula",
      instructions: "One quantifier each.",
      items: [
        { prompt: "Every admin has two-factor authentication.", names: { "admin(x)": "x is an admin", "twofa(x)": "x has two-factor authentication" }, answer: "all x: admin(x) -> twofa(x)" },
        { prompt: "Some admin has no two-factor authentication.", names: { "admin(x)": "x is an admin", "twofa(x)": "x has two-factor authentication" }, answer: "some x: admin(x) && !twofa(x)" },
        { prompt: "No guest is an admin.", names: { "guest(x)": "x is a guest", "admin(x)": "x is an admin" }, answer: "all x: guest(x) -> !admin(x)" },
        { prompt: "Only admins can delete.", names: { "admin(x)": "x is an admin", "del(x)": "x can delete" }, answer: "all x: del(x) -> admin(x)", why: "“Only” turns the arrow round: whoever can delete is an admin." },
        { prompt: "There are paid orders, and all of them are shipped.", names: { "paid(x)": "order x is paid", "shipped(x)": "order x is shipped" }, answer: "(some x: paid(x)) && (all x: paid(x) -> shipped(x))", why: "Without the first half, a shop with no paid orders would satisfy the sentence." },
      ],
    },
    {
      kind: "choice",
      instructions: "What does the formula say?",
      items: [
        { prompt: "`all x: admin(x) && twofa(x)`", options: ["Every admin has 2FA.", "Everybody is an admin with 2FA.", "Some admin has 2FA."], answer: 1, why: "“Every A is B” needs an arrow." },
        { prompt: "`some x: admin(x) -> twofa(x)`: in a company of 10 people with no admins, is it true?", options: ["Yes", "No"], answer: 0, why: "Anyone who isn't an admin makes the arrow true. That's why “some” goes with “and”." },
        { prompt: "What does `[].every((u) => u.isAdmin)` return?", options: ["`true`", "`false`", "`undefined`"], answer: 0 },
      ],
    },
  ]),
  lecture("negating-quantifiers", "Negation, proof and counterexample"),
  practice("negation-practice", "Practice: not every, not any", [
    {
      kind: "formula",
      instructions: "Write the negation without `!` in front of a quantifier or a bracket.",
      items: [
        { prompt: "Not: “every test passed”.", names: { "passed(x)": "test x passed" }, start: "!(all x: passed(x))", answer: "some x: !passed(x)", max: 1 },
        { prompt: "Not: “some service is down”.", names: { "down(x)": "service x is down" }, start: "!(some x: down(x))", answer: "all x: !down(x)", max: 1 },
        { prompt: "Not: “every paid order was shipped or refunded”.", names: { "paid(x)": "", "shipped(x)": "", "refunded(x)": "" }, start: "!(all x: paid(x) -> shipped(x) || refunded(x))", answer: "some x: paid(x) && !shipped(x) && !refunded(x)", max: 4, why: "That's the monitoring query for the rule." },
      ],
    },
    {
      kind: "match",
      instructions: "Match each statement with its negation.",
      pairs: [
        { left: "All users are active.", right: "Some user isn't active." },
        { left: "No user is active.", right: "Some user is active." },
        { left: "Every active user has an email.", right: "Some active user has no email." },
        { left: "Some active user has no phone.", right: "Every active user has a phone." },
      ],
      extra: ["Some inactive user has an email.", "No active user has an email."],
    },
    {
      kind: "choice",
      instructions: "How much is the evidence worth?",
      items: [
        { prompt: "“`sort` works for every array.” 500 random tests pass. What do we know for certain?", options: ["The claim is proved", "It works for those 500 arrays", "The claim is probably false"], answer: 1 },
        { prompt: "What disproves “no customer has two carts”?", options: ["A customer with two carts", "A customer with one cart", "A search through 1,000 customers without finding any", "A customer with no cart"], answer: 0 },
        { prompt: "“It works on my machine.” Which kind of claim is it?", options: ["For every environment…", "There is an environment…", "There is no environment…"], answer: 1 },
      ],
    },
  ]),
  lecture("nested-quantifiers", "Nested quantifiers"),
  practice("small-worlds-practice", "Practice: build a small world", [
    {
      kind: "world",
      instructions: "Change the world until each statement has the value it needs.",
      items: [
        {
          prompt: "Warm-up. Some admins are testers, but not all.",
          objects: ["ann", "bob", "eve"],
          props: { admin: "is an admin", tester: "is a tester" },
          statements: [
            { f: "some x: admin(x) && tester(x)", text: "Some admin is a tester.", want: true },
            { f: "all x: admin(x) -> tester(x)", text: "Every admin is a tester.", want: false },
            { f: "all x: tester(x) -> admin(x)", text: "Every tester is an admin.", want: true },
          ],
          live: true,
          solution: { admin: ["ann", "bob"], tester: ["ann"] },
        },
        {
          prompt: "Each service has an owner, but nobody owns every service.",
          objects: ["ann", "bob", "api", "web"],
          props: { service: "is a service", person: "is a person" },
          rels: { owns: "owns" },
          init: { service: ["api", "web"], person: ["ann", "bob"] },
          locked: ["service", "person"],
          statements: [
            { f: "all s: service(s) -> some p: person(p) && owns(p, s)", text: "Every service is owned by some person.", want: true },
            { f: "some p: person(p) && all s: service(s) -> owns(p, s)", text: "Some person owns every service.", want: false },
          ],
          live: true,
          solution: { service: ["api", "web"], person: ["ann", "bob"], owns: ["ann>api", "bob>web"] },
        },
        {
          prompt: "Vacuous truth. Make both statements true.",
          objects: ["a", "b"],
          props: { failed: "failed", retried: "was retried" },
          init: { failed: ["a"] },
          statements: [
            { f: "all x: failed(x) -> retried(x)", text: "Every failed job was retried.", want: true },
            { f: "all x: failed(x) -> !retried(x)", text: "No failed job was retried.", want: true },
          ],
          solution: { failed: [] },
          why: "“Every” and “no” can be true together, if there are no failed jobs.",
        },
      ],
    },
    {
      kind: "formula",
      instructions: "Two quantifiers each. Mind the order.",
      items: [
        { prompt: "Everyone has a reviewer.", names: { "reviews(x, y)": "x reviews y's code" }, answer: "all y: some x: reviews(x, y)" },
        { prompt: "There's somebody who reviews everyone.", names: { "reviews(x, y)": "x reviews y's code" }, answer: "some x: all y: reviews(x, y)" },
        { prompt: "Not everyone has a reviewer. Start with `some`.", names: { "reviews(x, y)": "x reviews y's code" }, start: "!(all y: some x: reviews(x, y))", answer: "some y: all x: !reviews(x, y)", max: 1 },
        { prompt: "Nobody reviews their own code.", names: { "reviews(x, y)": "x reviews y's code" }, answer: "all x: !reviews(x, x)" },
      ],
    },
  ]),
  lecture("quantifiers-in-code", "Quantifiers in code and SQL"),
  js({
    slug: "quantifiers-in-code-practice",
    title: "Practice: every and some in JavaScript",
    starter: `function allPaid(orders) {
  let ok = true;
  for (const o of orders) ok = o.paid;
  return ok;
}

function safeToDeploy(reviews) {
  return reviews.every((r) => r.ok);
}

function hasVariant(product, color, size) {
  return product.variants.some((v) => v.color === color) && product.variants.some((v) => v.size === size);
}

function everyServiceHasOwner(services, people) {
  return false;
}

function orphan(services, people) {
  return null;
}

console.log(allPaid([{ paid: false }, { paid: true }]), allPaid([{ paid: true }]), allPaid([]));
console.log(safeToDeploy([]), safeToDeploy([{ ok: true }, { ok: true }]), safeToDeploy([{ ok: true }, { ok: false }]));

const shirt = { variants: [{ color: "red", size: "L" }, { color: "blue", size: "M" }] };
console.log(hasVariant(shirt, "red", "L"), hasVariant(shirt, "red", "M"));

const people = [{ name: "Ann", owns: ["api"] }, { name: "Bob", owns: ["web", "api"] }];
console.log(everyServiceHasOwner(["api", "web"], people), everyServiceHasOwner(["api", "mail"], people), everyServiceHasOwner([], []));
console.log(orphan(["api", "mail", "jobs"], people), orphan(["api"], people));
`,
    solution: `function allPaid(orders) {
  return orders.every((o) => o.paid);
}

function safeToDeploy(reviews) {
  return reviews.length > 0 && reviews.every((r) => r.ok);
}

function hasVariant(product, color, size) {
  return product.variants.some((v) => v.color === color && v.size === size);
}

function everyServiceHasOwner(services, people) {
  return services.every((s) => people.some((p) => p.owns.includes(s)));
}

function orphan(services, people) {
  return services.find((s) => !people.some((p) => p.owns.includes(s))) ?? null;
}

console.log(allPaid([{ paid: false }, { paid: true }]), allPaid([{ paid: true }]), allPaid([]));
console.log(safeToDeploy([]), safeToDeploy([{ ok: true }, { ok: true }]), safeToDeploy([{ ok: true }, { ok: false }]));

const shirt = { variants: [{ color: "red", size: "L" }, { color: "blue", size: "M" }] };
console.log(hasVariant(shirt, "red", "L"), hasVariant(shirt, "red", "M"));

const people = [{ name: "Ann", owns: ["api"] }, { name: "Bob", owns: ["web", "api"] }];
console.log(everyServiceHasOwner(["api", "web"], people), everyServiceHasOwner(["api", "mail"], people), everyServiceHasOwner([], []));
console.log(orphan(["api", "mail", "jobs"], people), orphan(["api"], people));
`,
    expectedOutput: "false true true\nfalse true false\ntrue false\ntrue false true\nmail null\n",
  }),
  quiz("predicates-quiz", "Quiz: predicates and quantifiers", [
    ["Which formula says “every admin has 2FA”?", "∀x (admin(x) ∧ has2fa(x))", "*∀x (admin(x) → has2fa(x))", "∃x (admin(x) → has2fa(x))", "∀x (has2fa(x) → admin(x))"],
    ["What is the negation of “all tests passed”?", "No test passed", "*Some test didn't pass", "Some test passed", "All tests failed"],
    ["`[].some(f)` and `[].every(f)` return…", "true and true", "false and false", "*false and true", "true and false"],
    ["∃y ∀x R(y, x) compared with ∀x ∃y R(y, x):", "They are equivalent", "*The first is stronger: it implies the second", "The second is stronger: it implies the first", "Neither implies the other"],
    ["What is enough to refute “the parser accepts every valid file”?", "*One valid file that it rejects", "One invalid file that it accepts", "A hundred valid files that it accepts", "A proof about all files"],
    ["“Only admins can delete.” Which formula?", "∀x (admin(x) → delete(x))", "*∀x (delete(x) → admin(x))", "∀x (admin(x) ∧ delete(x))"],
    ["A product has variants (red, L) and (blue, M). Which check wrongly says that there's a red M?", "`variants.some(v => v.color === \"red\" && v.size === \"M\")`", "*`variants.some(v => v.color === \"red\") && variants.some(v => v.size === \"M\")`", "`variants.find(v => v.color === \"red\" && v.size === \"M\") !== undefined`"],
    ["How is “customers all of whose orders are paid” usually written in SQL?", "EXISTS (an order that is paid)", "*NOT EXISTS (an order that isn't paid)", "NOT EXISTS (an order that is paid)", "EXISTS (an order that isn't paid)"],
    ["What does the previous query do with customers who have no orders?", "*Includes them", "Excludes them", "Fails with an error"],
    ["A loop checks that all elements are valid. When may it stop early?", "After the first valid element", "*After the first invalid element", "Never"],
  ]),
]);
