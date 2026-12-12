import type { ModuleDef } from "../types";
import { jsPractice, L, lecture } from "./shared";

export const textGymModule: ModuleDef = {
  slug: "text-gym",
  title: L("Practice gym: text processing", "Тренажер: обробка тексту"),
  slides: [
    lecture("text-recipes", L("Recipes for working with text", "Рецепти роботи з текстом")),
    jsPractice({
      slug: "phone-numbers",
      title: L("Practice: Ukrainian phone numbers", "Практика: Українські номери телефонів"),
      starter: `function toE164(text) {
  return "+38" + text;
}

function pretty(e164) {
  return e164;
}

for (const input of ["067 123 45 67", "(067)1234567", "+38 067-123-45-67", "380671234567", "0441234567", "67 123 45 67", "+380 67 123 45 67 8", "067-123-45-6x", "+1 067 123 45 67"]) {
  const e164 = toE164(input);
  console.log(input.padEnd(22), e164 ?? "invalid", e164 ? pretty(e164) : "");
}
`,
      solution: `function toE164(text) {
  if (/[^\\d\\s()+-]/.test(text)) return null;
  const digits = text.replace(/\\D/g, "");
  const local = digits.startsWith("380") ? digits.slice(2) : digits;
  if (text.trim().startsWith("+") && !digits.startsWith("380")) return null;
  return /^0\\d{9}$/.test(local) ? \`+38\${local}\` : null;
}

function pretty(e164) {
  const [, code, a, b, c] = /^\\+38(\\d{3})(\\d{3})(\\d{2})(\\d{2})$/.exec(e164);
  return \`+38 (\${code}) \${a}-\${b}-\${c}\`;
}

for (const input of ["067 123 45 67", "(067)1234567", "+38 067-123-45-67", "380671234567", "0441234567", "67 123 45 67", "+380 67 123 45 67 8", "067-123-45-6x", "+1 067 123 45 67"]) {
  const e164 = toE164(input);
  console.log(input.padEnd(22), e164 ?? "invalid", e164 ? pretty(e164) : "");
}
`,
      expectedOutput: "067 123 45 67          +380671234567 +38 (067) 123-45-67\n(067)1234567           +380671234567 +38 (067) 123-45-67\n+38 067-123-45-67      +380671234567 +38 (067) 123-45-67\n380671234567           +380671234567 +38 (067) 123-45-67\n0441234567             +380441234567 +38 (044) 123-45-67\n67 123 45 67           invalid \n+380 67 123 45 67 8    invalid \n067-123-45-6x          invalid \n+1 067 123 45 67       invalid \n",
    }),
    jsPractice({
      slug: "csv-parser",
      title: L("Practice: A CSV parser", "Практика: Розбір CSV"),
      starter: `function parseCsv(text) {
  const [header, ...rows] = text.split("\\n");
  const keys = header.split(",");
  return rows.map((row) => Object.fromEntries(row.split(",").map((v, i) => [keys[i], v])));
}

const csv = 'name,city,note\\r\\nAnn,"Kyiv, Ukraine",ok\\r\\n"Bohdan ""Bo""",Lviv,"two\\nlines"\\r\\nEva,,\\r\\n';
console.log(parseCsv(csv));
console.log(parseCsv("a,b\\n1,2"));
`,
      solution: `function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\\n" || ch === "\\r") {
      if (ch === "\\r" && text[i + 1] === "\\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const [keys, ...data] = rows;
  return data.map((values) => Object.fromEntries(keys.map((key, i) => [key, values[i] ?? ""])));
}

const csv = 'name,city,note\\r\\nAnn,"Kyiv, Ukraine",ok\\r\\n"Bohdan ""Bo""",Lviv,"two\\nlines"\\r\\nEva,,\\r\\n';
console.log(parseCsv(csv));
console.log(parseCsv("a,b\\n1,2"));
`,
      expectedOutput: "[\n  { name: 'Ann', city: 'Kyiv, Ukraine', note: 'ok' },\n  { name: 'Bohdan \"Bo\"', city: 'Lviv', note: 'two\\nlines' },\n  { name: 'Eva', city: '', note: '' }\n]\n[ { a: '1', b: '2' } ]\n",
    }),
    jsPractice({
      slug: "transliterate",
      title: L("Practice: Transliteration and slugs", "Практика: Транслітерація та адреси"),
      starter: `function transliterate(text) {
  return text;
}

function slug(title) {
  return title;
}

for (const word of ["Згорани", "Юрій", "Їжакевич", "Яготин", "Щастя", "Мар'яна", "Розгон", "Знам'янка", "Біла Церква"]) {
  console.log(word, "->", transliterate(word));
}
console.log(slug("  Як вивчити JavaScript за 30 днів? "));
`,
      solution: `const MAP = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z",
  и: "y", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh",
  щ: "shch", ь: "", ю: "iu", я: "ia", "'": "", "’": "",
};
const FIRST = { є: "ye", ї: "yi", й: "y", ю: "yu", я: "ya" };

function transliterate(text) {
  return text.replace(/[\\p{L}'’]+/gu, (word) => {
    let out = "";
    for (let i = 0; i < word.length; i++) {
      const lower = word[i].toLowerCase();
      let latin;
      if (lower === "г" && word[i - 1]?.toLowerCase() === "з") latin = "gh";
      else if (i === 0 && FIRST[lower]) latin = FIRST[lower];
      else latin = MAP[lower] ?? word[i];
      if (word[i] !== lower && latin) latin = latin[0].toUpperCase() + latin.slice(1);
      out += latin;
    }
    return out;
  });
}

function slug(title) {
  return transliterate(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

for (const word of ["Згорани", "Юрій", "Їжакевич", "Яготин", "Щастя", "Мар'яна", "Розгон", "Знам'янка", "Біла Церква"]) {
  console.log(word, "->", transliterate(word));
}
console.log(slug("  Як вивчити JavaScript за 30 днів? "));
`,
      expectedOutput: "Згорани -> Zghorany\nЮрій -> Yurii\nЇжакевич -> Yizhakevych\nЯготин -> Yahotyn\nЩастя -> Shchastia\nМар'яна -> Mariana\nРозгон -> Rozghon\nЗнам'янка -> Znamianka\nБіла Церква -> Bila Tserkva\nyak-vyvchyty-javascript-za-30-dniv\n",
    }),
    jsPractice({
      slug: "word-wrap",
      title: L("Practice: Word wrap and a table", "Практика: Перенесення слів і таблиця"),
      starter: `function wrap(text, width) {
  return [text];
}

function table(rows) {
  return rows.map((r) => r.join(" ")).join("\\n");
}

console.log(wrap("JavaScript runs in every browser and on servers too", 16).join("\\n"));
console.log(wrap("Supercalifragilistic is long", 8));
console.log(table([["name", "city", "orders"], ["Ann", "Kyiv", 12], ["Bohdan", "Lviv", 3], ["Eva", "Odesa", 120]]));
`,
      solution: `function wrap(text, width) {
  const lines = [];
  let line = "";
  for (let word of text.split(/\\s+/).filter(Boolean)) {
    while (word.length > width) {
      if (line) {
        lines.push(line);
        line = "";
      }
      lines.push(word.slice(0, width));
      word = word.slice(width);
    }
    if (!line) line = word;
    else if (line.length + 1 + word.length <= width) line += " " + word;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function table(rows) {
  const widths = rows[0].map((_, col) => Math.max(...rows.map((row) => String(row[col]).length)));
  const format = (row) =>
    row
      .map((value, col) =>
        typeof value === "number" ? String(value).padStart(widths[col]) : String(value).padEnd(widths[col]),
      )
      .join(" | ")
      .trimEnd();
  const [header, ...body] = rows;
  return [format(header), widths.map((w) => "-".repeat(w)).join("-+-"), ...body.map(format)].join("\\n");
}

console.log(wrap("JavaScript runs in every browser and on servers too", 16).join("\\n"));
console.log(wrap("Supercalifragilistic is long", 8));
console.log(table([["name", "city", "orders"], ["Ann", "Kyiv", 12], ["Bohdan", "Lviv", 3], ["Eva", "Odesa", 120]]));
`,
      expectedOutput: "JavaScript runs\nin every browser\nand on servers\ntoo\n[ 'Supercal', 'ifragili', 'stic is', 'long' ]\nname   | city  | orders\n-------+-------+-------\nAnn    | Kyiv  |     12\nBohdan | Lviv  |      3\nEva    | Odesa |    120\n",
    }),
    jsPractice({
      slug: "fuzzy-search",
      title: L("Practice: Fuzzy search", "Практика: Нечіткий пошук"),
      starter: `function distance(a, b) {
  return a === b ? 0 : 1;
}

function suggest(word, dictionary, max = 2) {
  return [];
}

console.log(distance("kitten", "sitting"), distance("", "abc"), distance("same", "same"), distance("Київ", "Киів"));
const dictionary = ["javascript", "java", "typescript", "python", "jasmine", "Jest"];
console.log(suggest("javascrpt", dictionary));
console.log(suggest("jaba", dictionary), suggest("tea", dictionary), suggest("JEST", dictionary, 0));
`,
      solution: `function distance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      const replace = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, replace);
    }
    previous = current;
  }
  return previous[b.length];
}

function suggest(word, dictionary, max = 2) {
  const lower = word.toLowerCase();
  return dictionary
    .map((w) => ({ w, d: distance(lower, w.toLowerCase()) }))
    .filter(({ d }) => d <= max)
    .sort((x, y) => x.d - y.d || (x.w < y.w ? -1 : 1))
    .map(({ w }) => w);
}

console.log(distance("kitten", "sitting"), distance("", "abc"), distance("same", "same"), distance("Київ", "Киів"));
const dictionary = ["javascript", "java", "typescript", "python", "jasmine", "Jest"];
console.log(suggest("javascrpt", dictionary));
console.log(suggest("jaba", dictionary), suggest("tea", dictionary), suggest("JEST", dictionary, 0));
`,
      expectedOutput: "3 3 0 1\n[ 'javascript' ]\n[ 'java' ] [] [ 'Jest' ]\n",
    }),
  ],
};
