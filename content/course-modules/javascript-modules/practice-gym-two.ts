import type { ModuleDef } from "../types";
import { jsPractice, L, lecture } from "./shared";

export const practiceGymTwoModule: ModuleDef = {
  slug: "practice-gym-two",
  title: L("Practice gym: harder tasks", "Тренажер: складніші задачі"),
  slides: [
    lecture("problem-patterns", L("Recognise the kind of problem", "Розпізнайте тип задачі")),
    jsPractice({
      slug: "free-slots",
      title: L("Practice: Meetings and free time", "Практика: Зустрічі та вільний час"),
      starter: `function merge(meetings) {
  return meetings;
}

function free(meetings, from, to, length) {
  return [];
}

function rooms(meetings) {
  return 0;
}

const day = [[600, 660], [540, 570], [630, 720], [720, 750], [900, 960], [545, 560]];
console.log(merge(day));
console.log(free(day, 540, 1080, 60));
console.log(free([], 0, 30, 60), free([[0, 100]], 50, 200, 10));
console.log(rooms(day), rooms([[60, 90], [90, 120]]), rooms([]));
console.log(day.length, day[0]);
`,
      solution: `const byStart = (meetings) => [...meetings].sort((a, b) => a[0] - b[0]);

function merge(meetings) {
  const out = [];
  for (const [start, end] of byStart(meetings)) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}

function free(meetings, from, to, length) {
  const gaps = [];
  let cursor = from;
  for (const [start, end] of [...merge(meetings), [to, to]]) {
    const gapEnd = Math.min(start, to);
    if (gapEnd - cursor >= length) gaps.push([cursor, gapEnd]);
    cursor = Math.max(cursor, end);
  }
  return gaps;
}

function rooms(meetings) {
  const events = meetings.flatMap(([start, end]) => [[start, 1], [end, -1]]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let now = 0;
  let most = 0;
  for (const [, change] of events) {
    now += change;
    most = Math.max(most, now);
  }
  return most;
}

const day = [[600, 660], [540, 570], [630, 720], [720, 750], [900, 960], [545, 560]];
console.log(merge(day));
console.log(free(day, 540, 1080, 60));
console.log(free([], 0, 30, 60), free([[0, 100]], 50, 200, 10));
console.log(rooms(day), rooms([[60, 90], [90, 120]]), rooms([]));
console.log(day.length, day[0]);
`,
      expectedOutput: "[ [ 540, 570 ], [ 600, 750 ], [ 900, 960 ] ]\n[ [ 750, 900 ], [ 960, 1080 ] ]\n[] [ [ 100, 200 ] ]\n2 1 0\n6 [ 600, 660 ]\n",
    }),
    jsPractice({
      slug: "islands-maze",
      title: L("Practice: Islands and a maze", "Практика: Острови й лабіринт"),
      starter: `function islands(map) {
  return [];
}

function steps(maze) {
  return -1;
}

console.log(islands(["##..#", "#...#", "..#..", "##..."]));
console.log(islands(["...", "..."]), islands(["###", "#.#", "###"]));
console.log(steps(["S.#.", "..#F", ".#..", "...."]));
console.log(steps(["S#F"]), steps(["SF"]));
`,
      solution: `const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function islands(map) {
  const seen = new Set();
  const sizes = [];

  function size(y, x) {
    const key = \`\${y},\${x}\`;
    if (map[y]?.[x] !== "#" || seen.has(key)) return 0;
    seen.add(key);
    return DIRECTIONS.reduce((sum, [dy, dx]) => sum + size(y + dy, x + dx), 1);
  }

  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {
      const n = size(y, x);
      if (n > 0) sizes.push(n);
    }
  }
  return sizes.sort((a, b) => b - a);
}

function steps(maze) {
  const y0 = maze.findIndex((row) => row.includes("S"));
  const x0 = maze[y0].indexOf("S");
  const seen = new Set([\`\${y0},\${x0}\`]);
  const queue = [[y0, x0, 0]];
  for (const [y, x, distance] of queue) {
    if (maze[y][x] === "F") return distance;
    for (const [dy, dx] of DIRECTIONS) {
      const ny = y + dy;
      const nx = x + dx;
      const cell = maze[ny]?.[nx];
      const key = \`\${ny},\${nx}\`;
      if (cell === undefined || cell === "#" || seen.has(key)) continue;
      seen.add(key);
      queue.push([ny, nx, distance + 1]);
    }
  }
  return -1;
}

console.log(islands(["##..#", "#...#", "..#..", "##..."]));
console.log(islands(["...", "..."]), islands(["###", "#.#", "###"]));
console.log(steps(["S.#.", "..#F", ".#..", "...."]));
console.log(steps(["S#F"]), steps(["SF"]));
`,
      expectedOutput: "[ 3, 2, 2, 1 ]\n[] [ 8 ]\n8\n-1 1\n",
    }),
    jsPractice({
      slug: "autocomplete",
      title: L("Practice: Autocompletion", "Практика: Автодоповнення"),
      starter: `class Autocomplete {
  #root = { next: new Map(), weight: 0 };

  add(word, weight = 1) {
    return this;
  }
  suggest(prefix, limit = 3) {
    return [];
  }
  has(word) {
    return false;
  }
}

const ac = new Autocomplete();
for (const w of ["java", "javascript", "JavaScript", "jacket", "jazz", "json", "javascript"]) ac.add(w);
console.log(ac.suggest("ja"));
console.log(ac.suggest("JAV", 10), ac.suggest("x"));
console.log(ac.suggest("", 2));
console.log(ac.has("java"), ac.has("jav"), ac.has("JSON"));
ac.add("jazz", 10);
console.log(ac.suggest("j", 1));
`,
      solution: `class Autocomplete {
  #root = { next: new Map(), weight: 0 };

  add(word, weight = 1) {
    let node = this.#root;
    for (const ch of word.toLowerCase()) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), weight: 0 });
      node = node.next.get(ch);
    }
    node.weight += weight;
    return this;
  }

  #find(prefix) {
    let node = this.#root;
    for (const ch of prefix) {
      node = node?.next.get(ch);
    }
    return node;
  }

  *#words(node, word) {
    if (node.weight > 0) yield { word, weight: node.weight };
    for (const [ch, child] of node.next) yield* this.#words(child, word + ch);
  }

  suggest(prefix, limit = 3) {
    const start = prefix.toLowerCase();
    const node = this.#find(start);
    if (!node) return [];
    return [...this.#words(node, start)]
      .sort((a, b) => b.weight - a.weight || (a.word < b.word ? -1 : 1))
      .slice(0, limit)
      .map(({ word }) => word);
  }

  has(word) {
    return (this.#find(word.toLowerCase())?.weight ?? 0) > 0;
  }
}

const ac = new Autocomplete();
for (const w of ["java", "javascript", "JavaScript", "jacket", "jazz", "json", "javascript"]) ac.add(w);
console.log(ac.suggest("ja"));
console.log(ac.suggest("JAV", 10), ac.suggest("x"));
console.log(ac.suggest("", 2));
console.log(ac.has("java"), ac.has("jav"), ac.has("JSON"));
ac.add("jazz", 10);
console.log(ac.suggest("j", 1));
`,
      expectedOutput: "[ 'javascript', 'jacket', 'java' ]\n[ 'javascript', 'java' ] []\n[ 'javascript', 'jacket' ]\ntrue false true\n[ 'jazz' ]\n",
    }),
    jsPractice({
      slug: "queens",
      title: L("Practice: Queens on a board", "Практика: Ферзі на дошці"),
      starter: `function queens(n) {
  return null;
}

function countQueens(n) {
  return 0;
}

const solution = queens(6);
console.log(solution);
for (const col of solution ?? []) console.log(".".repeat(col) + "Q" + ".".repeat(5 - col));
console.log(queens(3), queens(1));
console.log([1, 2, 3, 4, 5, 6, 7, 8].map(countQueens).join(" "));
`,
      solution: `function* solve(n, columns = []) {
  const row = columns.length;
  if (row === n) {
    yield [...columns];
    return;
  }
  for (let col = 0; col < n; col++) {
    const attacked = columns.some((c, r) => c === col || Math.abs(c - col) === row - r);
    if (attacked) continue;
    columns.push(col);
    yield* solve(n, columns);
    columns.pop();
  }
}

function queens(n) {
  return solve(n).next().value ?? null;
}

function countQueens(n) {
  let count = 0;
  for (const _ of solve(n)) count++;
  return count;
}

const solution = queens(6);
console.log(solution);
for (const col of solution ?? []) console.log(".".repeat(col) + "Q" + ".".repeat(5 - col));
console.log(queens(3), queens(1));
console.log([1, 2, 3, 4, 5, 6, 7, 8].map(countQueens).join(" "));
`,
      expectedOutput: "[ 1, 3, 5, 0, 2, 4 ]\n.Q....\n...Q..\n.....Q\nQ.....\n..Q...\n....Q.\nnull [ 0 ]\n1 0 0 2 10 4 40 92\n",
    }),
    jsPractice({
      slug: "text-diff",
      title: L("Practice: What has changed?", "Практика: Що змінилося?"),
      starter: `function diff(oldLines, newLines) {
  return [...oldLines.map((l) => "- " + l), ...newLines.map((l) => "+ " + l)];
}

const before = ["milk", "bread", "eggs", "tea"];
const after = ["milk", "butter", "eggs", "coffee", "tea"];
console.log(diff(before, after).join("\\n"));
console.log("---");
console.log(diff(["a", "b", "c", "d"], ["b", "c", "x", "a"]).join(" | "));
console.log(diff([], ["new"]), diff(["old"], []), diff([], []));
`,
      solution: `function diff(oldLines, newLines) {
  const n = oldLines.length;
  const m = newLines.length;
  // lcs[i][j]: the length of the longest common part of oldLines[i..] and newLines[j..]
  const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = oldLines[i] === newLines[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }

  const out = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && oldLines[i] === newLines[j]) {
      out.push("  " + oldLines[i]);
      i++;
      j++;
    } else if (i < n && (j === m || lcs[i + 1][j] >= lcs[i][j + 1])) {
      out.push("- " + oldLines[i++]);
    } else {
      out.push("+ " + newLines[j++]);
    }
  }
  return out;
}

const before = ["milk", "bread", "eggs", "tea"];
const after = ["milk", "butter", "eggs", "coffee", "tea"];
console.log(diff(before, after).join("\\n"));
console.log("---");
console.log(diff(["a", "b", "c", "d"], ["b", "c", "x", "a"]).join(" | "));
console.log(diff([], ["new"]), diff(["old"], []), diff([], []));
`,
      expectedOutput: "  milk\n- bread\n+ butter\n  eggs\n+ coffee\n  tea\n---\n- a |   b |   c | - d | + x | + a\n[ '+ new' ] [ '- old' ] []\n",
    }),
    jsPractice({
      slug: "query-builder",
      title: L("Practice: Queries over arrays", "Практика: Запити до масивів"),
      starter: `function query(rows) {
  return {
    where(fn) {
      return this;
    },
    select(...fields) {
      return this;
    },
    orderBy(field, direction = "asc") {
      return this;
    },
    limit(n) {
      return this;
    },
    groupBy(field, aggregates) {
      return this;
    },
    run: () => rows,
  };
}

const staff = [
  { name: "Ann", city: "Lviv", pay: 50 },
  { name: "Bob", city: "Kyiv", pay: 70 },
  { name: "Eva", city: "Lviv", pay: 90 },
  { name: "Ivo", city: "Kyiv", pay: 70 },
  { name: "Lia", city: "Odesa", pay: 40 },
];
console.log(query(staff).select("name", "pay").limit(3).orderBy("pay", "desc").orderBy("name").run());
console.log(query(staff).where((r) => r.pay > 45).where((r) => r.city === "Lviv").select("name").run());
const report = query(staff)
  .groupBy("city", { people: (g) => g.length, total: (g) => g.reduce((s, r) => s + r.pay, 0) })
  .orderBy("total", "desc");
staff.push({ name: "Max", city: "Odesa", pay: 200 });
console.log(report.run());
console.log(staff.map((r) => r.name).join(""));
`,
      solution: `function query(rows) {
  const conditions = [];
  const orders = [];
  let fields = null;
  let max = Infinity;
  let group = null;

  return {
    where(fn) {
      conditions.push(fn);
      return this;
    },
    select(...names) {
      fields = names;
      return this;
    },
    orderBy(field, direction = "asc") {
      orders.push({ field, sign: direction === "desc" ? -1 : 1 });
      return this;
    },
    limit(n) {
      max = n;
      return this;
    },
    groupBy(field, aggregates) {
      group = { field, aggregates };
      return this;
    },
    run() {
      let result = rows.filter((row) => conditions.every((test) => test(row)));

      if (group) {
        const groups = new Map();
        for (const row of result) {
          const key = row[group.field];
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(row);
        }
        result = [...groups].map(([key, list]) => ({
          [group.field]: key,
          ...Object.fromEntries(Object.entries(group.aggregates).map(([name, fn]) => [name, fn(list)])),
        }));
      }

      result.sort((a, b) => {
        for (const { field, sign } of orders) {
          if (a[field] < b[field]) return -sign;
          if (a[field] > b[field]) return sign;
        }
        return 0;
      });
      result = result.slice(0, max);
      if (fields) result = result.map((row) => Object.fromEntries(fields.map((f) => [f, row[f]])));
      return result;
    },
  };
}

const staff = [
  { name: "Ann", city: "Lviv", pay: 50 },
  { name: "Bob", city: "Kyiv", pay: 70 },
  { name: "Eva", city: "Lviv", pay: 90 },
  { name: "Ivo", city: "Kyiv", pay: 70 },
  { name: "Lia", city: "Odesa", pay: 40 },
];
console.log(query(staff).select("name", "pay").limit(3).orderBy("pay", "desc").orderBy("name").run());
console.log(query(staff).where((r) => r.pay > 45).where((r) => r.city === "Lviv").select("name").run());
const report = query(staff)
  .groupBy("city", { people: (g) => g.length, total: (g) => g.reduce((s, r) => s + r.pay, 0) })
  .orderBy("total", "desc");
staff.push({ name: "Max", city: "Odesa", pay: 200 });
console.log(report.run());
console.log(staff.map((r) => r.name).join(""));
`,
      expectedOutput: "[\n  { name: 'Eva', pay: 90 },\n  { name: 'Bob', pay: 70 },\n  { name: 'Ivo', pay: 70 }\n]\n[ { name: 'Ann' }, { name: 'Eva' } ]\n[\n  { city: 'Odesa', people: 2, total: 240 },\n  { city: 'Lviv', people: 2, total: 140 },\n  { city: 'Kyiv', people: 2, total: 140 }\n]\nAnnBobEvaIvoLiaMax\n",
    }),
    jsPractice({
      slug: "mini-markdown",
      title: L("Practice: Markdown to HTML", "Практика: Markdown у HTML"),
      starter: `function toHtml(markdown) {
  return markdown;
}

console.log(toHtml(\`# Hello, *world*
First line
second **bold** line

- one
- two with \\\`a < b && **no**\\\`
### End
See [docs](https://x.ua/?a=1&b=2) or [bad](javascript:alert(1))
<script>alert(1)</script>
[sly](/" onclick="steal())\`));
`,
      solution: `const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function inline(text) {
  return escape(text)
    .split(/(\`[^\`]+\`)/)
    .map((part, i) => {
      if (i % 2 === 1) return \`<code>\${part.slice(1, -1)}</code>\`;
      return part
        .replace(/\\[([^\\]]+)\\]\\(((?:[^()]|\\([^()]*\\))+)\\)/g, (_, label, url) =>
          /^(https?:\\/\\/|\\/)/.test(url) ? \`<a href="\${url}">\${label}</a>\` : label,
        )
        .replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>")
        .replace(/\\*(.+?)\\*/g, "<em>$1</em>");
    })
    .join("");
}

function toHtml(markdown) {
  const blocks = [];
  let list = [];
  let paragraph = [];
  const flush = () => {
    if (list.length) blocks.push(\`<ul>\${list.map((x) => \`<li>\${inline(x)}</li>\`).join("")}</ul>\`);
    if (paragraph.length) blocks.push(\`<p>\${inline(paragraph.join(" "))}</p>\`);
    list = [];
    paragraph = [];
  };

  for (const line of markdown.split("\\n")) {
    const heading = /^(#{1,3}) (.+)$/.exec(line);
    if (heading) {
      flush();
      const level = heading[1].length;
      blocks.push(\`<h\${level}>\${inline(heading[2])}</h\${level}>\`);
    } else if (line.startsWith("- ")) {
      if (paragraph.length) flush();
      list.push(line.slice(2));
    } else if (line.trim() === "") {
      flush();
    } else {
      if (list.length) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks.join("\\n");
}

console.log(toHtml(\`# Hello, *world*
First line
second **bold** line

- one
- two with \\\`a < b && **no**\\\`
### End
See [docs](https://x.ua/?a=1&b=2) or [bad](javascript:alert(1))
<script>alert(1)</script>
[sly](/" onclick="steal())\`));
`,
      expectedOutput: "<h1>Hello, <em>world</em></h1>\n<p>First line second <strong>bold</strong> line</p>\n<ul><li>one</li><li>two with <code>a &lt; b &amp;&amp; **no**</code></li></ul>\n<h3>End</h3>\n<p>See <a href=\"https://x.ua/?a=1&amp;b=2\">docs</a> or bad &lt;script&gt;alert(1)&lt;/script&gt; <a href=\"/&quot; onclick=&quot;steal()\">sly</a></p>\n",
    }),
    jsPractice({
      slug: "game-of-life",
      title: L("Practice: The Game of Life", "Практика: Гра «Життя»"),
      starter: `function life(rows, generations) {
  return rows;
}

const glider = [".#...", "..#..", "###..", ".....", "....."];
console.log(life(glider, 4).join("\\n"));
console.log(life(["###"], 1), life(["###"], 2));
console.log(life(["##", "##"], 100).join("/"), life(["#"], 1));
`,
      solution: `function life(rows, generations) {
  let alive = new Set();
  rows.forEach((row, y) => [...row].forEach((ch, x) => ch === "#" && alive.add(\`\${y},\${x}\`)));

  for (let g = 0; g < generations; g++) {
    const neighbours = new Map();
    for (const cell of alive) {
      const [y, x] = cell.split(",").map(Number);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dy === 0 && dx === 0) continue;
          const key = \`\${y + dy},\${x + dx}\`;
          neighbours.set(key, (neighbours.get(key) ?? 0) + 1);
        }
      }
    }
    const next = new Set();
    for (const [key, n] of neighbours) {
      if (n === 3 || (n === 2 && alive.has(key))) next.add(key);
    }
    alive = next;
  }

  return rows.map((row, y) => [...row].map((_, x) => (alive.has(\`\${y},\${x}\`) ? "#" : ".")).join(""));
}

const glider = [".#...", "..#..", "###..", ".....", "....."];
console.log(life(glider, 4).join("\\n"));
console.log(life(["###"], 1), life(["###"], 2));
console.log(life(["##", "##"], 100).join("/"), life(["#"], 1));
`,
      expectedOutput: ".....\n..#..\n...#.\n.###.\n.....\n[ '.#.' ] [ '###' ]\n##/## [ '.' ]\n",
    }),
  ],
};
