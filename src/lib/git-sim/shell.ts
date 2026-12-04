/**
 * A tiny shell around the Git simulator: quoting, `&&`/`||`/`;`, `>`/`>>` redirection and the file
 * commands a Git exercise needs (echo, printf, cat, ls, touch, rm, mv, mkdir, sed -i). Plus
 * `teammate`, a simulator-only command that pushes commits to a remote as another developer would.
 */
import { runGit, serverFor, GIT_HELP } from "./commands";
import { fail, GitError, normPath, Repo, short } from "./repo";

export type TranscriptEntry = {
  command: string;
  output: string;
  error: boolean;
  /** `clear` was run: an interactive terminal empties its screen. */
  clear?: boolean;
  /** The prompt shown when the command was typed (set by interactive terminals). */
  prompt?: string;
};

type Tok = { kind: "word"; value: string } | { kind: "op"; value: string };

/** Splits a command line into words and operators, honouring quotes, escapes and # comments. */
export function lex(line: string): Tok[] {
  const out: Tok[] = [];
  let cur = "";
  let inWord = false;
  const flush = () => {
    if (inWord) out.push({ kind: "word", value: cur });
    cur = "";
    inWord = false;
  };
  for (let i = 0; i < line.length; ) {
    const ch = line[i];
    if (ch === "'") {
      const end = line.indexOf("'", i + 1);
      if (end < 0) fail("bash: unexpected EOF while looking for matching `''");
      cur += line.slice(i + 1, end);
      inWord = true;
      i = end + 1;
      continue;
    }
    if (ch === '"') {
      i++;
      while (i < line.length && line[i] !== '"') {
        if (line[i] === "\\" && i + 1 < line.length && '"\\$`'.includes(line[i + 1])) {
          cur += line[i + 1];
          i += 2;
        } else cur += line[i++];
      }
      if (i >= line.length) fail('bash: unexpected EOF while looking for matching `"\'');
      i++;
      inWord = true;
      continue;
    }
    if (ch === "\\" && i + 1 < line.length) {
      cur += line[i + 1];
      inWord = true;
      i += 2;
      continue;
    }
    if (/\s/.test(ch)) {
      flush();
      i++;
      continue;
    }
    if (ch === "#" && !inWord) break;
    const two = line.slice(i, i + 2);
    if (two === "&&" || two === "||" || two === ">>") {
      flush();
      out.push({ kind: "op", value: two });
      i += 2;
      continue;
    }
    if (ch === ";" || ch === ">" || ch === "|" || ch === "<") {
      flush();
      out.push({ kind: "op", value: ch });
      i++;
      continue;
    }
    cur += ch;
    inWord = true;
    i++;
  }
  flush();
  return out;
}

const unescape = (s: string) => s.replace(/\\(n|t|\\)/g, (_, c: string) => (c === "n" ? "\n" : c === "t" ? "\t" : "\\"));

const MAX_FILE = 20_000;

function writeFile(repo: Repo, path: string, content: string, append: boolean) {
  const p = normPath(path);
  if (!p || p === "." || p.startsWith("..") || p.startsWith("/")) fail(`bash: ${path}: the simulator only writes files inside the project folder`);
  if (p === ".git" || p.startsWith(".git/")) fail(`bash: ${path}: leave .git to Git`);
  const next = append ? (repo.work[p] ?? "") + content : content;
  if (next.length > MAX_FILE) fail(`bash: ${path}: file too large for the simulator`);
  repo.work[p] = next;
}

function ls(repo: Repo, args: string[]) {
  const all = args.some((a) => a.startsWith("-") && a.includes("a"));
  const dir = normPath(args.find((a) => !a.startsWith("-")) ?? ".");
  const base = dir === "." ? "" : `${dir}/`;
  const names = new Set<string>();
  for (const p of Object.keys(repo.work)) {
    if (!p.startsWith(base)) continue;
    const rest = p.slice(base.length);
    const slash = rest.indexOf("/");
    names.add(slash < 0 ? rest : `${rest.slice(0, slash)}/`);
  }
  if (base && !names.size) fail(`ls: cannot access '${dir}': No such file or directory`);
  if (all && !base && repo.initialized) names.add(".git/");
  return [...names]
    .filter((n) => all || !n.startsWith("."))
    .sort()
    .join("  ");
}

function rmFiles(repo: Repo, args: string[]) {
  const recursive = args.some((a) => /^-\w*r/i.test(a));
  const force = args.some((a) => /^-\w*f/.test(a));
  for (const raw of args.filter((a) => !a.startsWith("-"))) {
    const p = normPath(raw);
    if (p in repo.work) delete repo.work[p];
    else {
      const inside = Object.keys(repo.work).filter((k) => k.startsWith(`${p}/`));
      if (inside.length && !recursive) fail(`rm: cannot remove '${raw}': Is a directory`);
      if (!inside.length && !force) fail(`rm: cannot remove '${raw}': No such file or directory`);
      for (const k of inside) delete repo.work[k];
    }
  }
  return "";
}

/** POSIX basic regex (sed's default) → JS: `(`, `)`, `{`, `}`, `+`, `?`, `|` are literal unless escaped. */
function breToJs(pattern: string) {
  let out = "";
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    if (ch === "\\" && i + 1 < pattern.length) {
      const next = pattern[++i];
      out += "(){}+?|".includes(next) ? next : `\\${next}`;
    } else out += "(){}+?|".includes(ch) ? `\\${ch}` : ch;
  }
  return out;
}

/** sed replacement → JS replacement: `&` is the match, `\1` a group, `\&` a literal ampersand. */
const sedReplacement = (r: string) =>
  r.replace(/\$/g, "$$$$").replace(/\\([&\d/\\])|&/g, (m, esc: string | undefined) => (esc === undefined ? "$&" : /\d/.test(esc) ? `$${esc}` : esc));

function sed(repo: Repo, args: string[]) {
  const inPlace = args.includes("-i");
  const extended = args.includes("-E") || args.includes("-r");
  const [script, file] = args.filter((a) => !["-i", "-e", "-E", "-r"].includes(a));
  if (!script || !file) fail("sed: usage in the simulator: sed -i 's/old/new/[g]' <file>");
  const m = /^s(.)(.*?)\1(.*?)\1(g?)$/.exec(script);
  if (!m) fail(`sed: -e expression #1: the simulator supports s/old/new/ and s/old/new/g only`);
  const p = normPath(file);
  if (!(p in repo.work)) fail(`sed: can't read ${file}: No such file or directory`);
  let re: RegExp;
  try {
    re = new RegExp(extended ? m![2] : breToJs(m![2]), m![4] ? "g" : "");
  } catch {
    return fail(`sed: -e expression #1: invalid regular expression`);
  }
  const replacement = sedReplacement(m![3]);
  const next = repo.work[p]
    .split("\n")
    .map((line) => line.replace(re, replacement))
    .join("\n");
  if (inPlace) {
    repo.work[p] = next;
    return "";
  }
  return next;
}

/**
 * teammate commit <branch> "<message>" <path>=<content>... [--rm <path>] [--from <branch>] [--remote <name|url>]
 * teammate delete <branch>         teammate tag <name> <branch>
 */
function teammate(repo: Repo, args: string[]) {
  const [action, ...rest] = args;
  const opt = (name: string) => {
    const at = rest.indexOf(name);
    if (at < 0) return undefined;
    const value = rest[at + 1];
    rest.splice(at, 2);
    return value;
  };
  const removals: string[] = [];
  for (let at = rest.indexOf("--rm"); at >= 0; at = rest.indexOf("--rm")) {
    removals.push(normPath(rest[at + 1] ?? ""));
    rest.splice(at, 2);
  }
  const remoteArg = opt("--remote");
  const from = opt("--from");
  let server;
  if (remoteArg && !repo.remotes.has(remoteArg)) server = serverFor(repo, remoteArg);
  else {
    const name = remoteArg ?? (repo.remotes.has("origin") ? "origin" : [...repo.remotes.keys()][0]);
    if (!name) {
      if (repo.servers.size !== 1) fail("teammate: there is no remote yet: add one with git remote add origin <url> or pass --remote <url>");
      server = [...repo.servers.values()][0];
    } else server = serverFor(repo, repo.remotes.get(name)!);
  }
  const author = "Teammate <teammate@example.com>";

  if (action === "commit") {
    const [branch, message, ...files] = rest;
    if (!branch || !message) fail('teammate: usage: teammate commit <branch> "<message>" <file>=<content>...');
    const base = server.branches.get(branch) ?? (from ? server.branches.get(from) : undefined);
    if (!server.branches.has(branch) && from && !base) fail(`teammate: the remote has no branch '${from}'`);
    const tree = base ? { ...repo.commit(base).tree } : {};
    for (const f of files) {
      const eq = f.indexOf("=");
      if (eq <= 0) fail(`teammate: expected <file>=<content>, got '${f}'`);
      const content = unescape(f.slice(eq + 1));
      tree[normPath(f.slice(0, eq))] = content.endsWith("\n") || !content ? content : `${content}\n`;
    }
    for (const p of removals) delete tree[p];
    const c = repo.newCommit(base ? [base] : [], tree, message, author);
    server.branches.set(branch, c.id);
    return `(simulated) your teammate pushed ${short(c.id)} "${message}" to ${branch} on ${server.url}`;
  }
  if (action === "delete") {
    if (!server.branches.delete(rest[0])) fail(`teammate: the remote has no branch '${rest[0]}'`);
    return `(simulated) your teammate deleted the branch ${rest[0]} on ${server.url}`;
  }
  if (action === "tag") {
    const [name, branch] = rest;
    const target = server.branches.get(branch);
    if (!name || !target) fail("teammate: usage: teammate tag <name> <branch>");
    server.tags.set(name, { target: target!, annotated: { message: name, tagger: author } });
    return `(simulated) your teammate pushed the tag ${name}`;
  }
  return fail("teammate: usage: teammate commit | delete | tag (simulator-only helper)");
}

const SHELL_HELP = `${GIT_HELP}

Files: echo "text" > file   (>> appends)   printf "a\\nb\\n" > file   cat file   ls
       touch file   rm file   mv old new   sed -i 's/old/new/' file
Chain commands with && or ; and use # for comments.`;

/** Runs one simple command (no operators) and returns its standard output. */
function exec(repo: Repo, words: string[]): { out: string; clear?: boolean } {
  const [name, ...args] = words;
  switch (name) {
    case "git":
      return { out: runGit(repo, args) };
    case "echo": {
      let rest = args;
      let newline = true;
      let escapes = false;
      while (rest[0] === "-n" || rest[0] === "-e" || rest[0] === "-ne" || rest[0] === "-en") {
        if (rest[0].includes("n")) newline = false;
        if (rest[0].includes("e")) escapes = true;
        rest = rest.slice(1);
      }
      const text = rest.join(" ");
      return { out: (escapes ? unescape(text) : text) + (newline ? "\n" : "") };
    }
    case "printf": {
      if (!args.length) fail("printf: usage: printf format [arguments]");
      let k = 1;
      const out = unescape(args[0]).replace(/%s/g, () => args[k++] ?? "");
      return { out };
    }
    case "cat": {
      if (!args.length) fail("cat: the simulator needs a file name");
      return {
        out: args
          .map((f) => {
            const p = normPath(f);
            if (!(p in repo.work)) {
              if (Object.keys(repo.work).some((k) => k.startsWith(`${p}/`))) fail(`cat: ${f}: Is a directory`);
              fail(`cat: ${f}: No such file or directory`);
            }
            return repo.work[p];
          })
          .join(""),
      };
    }
    case "ls":
    case "dir":
      return { out: ls(repo, args) };
    case "touch":
      for (const f of args) if (!(normPath(f) in repo.work)) writeFile(repo, f, "", false);
      return { out: "" };
    case "rm":
      return { out: rmFiles(repo, args) };
    case "mv": {
      const [from, to] = args.filter((a) => !a.startsWith("-")).map(normPath);
      if (!from || !to) fail("mv: missing destination file operand");
      const moved = Object.keys(repo.work).filter((p) => p === from || p.startsWith(`${from}/`));
      if (!moved.length) fail(`mv: cannot stat '${from}': No such file or directory`);
      for (const p of moved) {
        const target = p === from ? to : `${to}/${p.slice(from.length + 1)}`;
        repo.work[target] = repo.work[p];
        delete repo.work[p];
      }
      return { out: "" };
    }
    case "mkdir":
      return { out: "" };
    case "sed":
      return { out: sed(repo, args) };
    case "pwd":
      return { out: "/repo\n" };
    case "cd":
      return fail("cd: the simulator works in a single folder (/repo)");
    case "clear":
      return { out: "", clear: true };
    case "help":
      return { out: SHELL_HELP };
    case "teammate":
      return { out: teammate(repo, args) };
    case "vim":
    case "vi":
    case "nano":
    case "code":
    case "notepad":
      return fail(`${name}: there is no editor in the simulator: write files with echo "text" > file`);
    default:
      return fail(`${name}: command not found (type 'help' for the commands the simulator knows)`);
  }
}

type Simple = { words: string[]; redirect: { op: ">" | ">>"; file: string } | null; next: "&&" | "||" | ";" | null };

function parse(tokens: Tok[]): Simple[] {
  const out: Simple[] = [];
  let cur: Simple = { words: [], redirect: null, next: null };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.kind === "word") {
      cur.words.push(t.value);
      continue;
    }
    if (t.value === ">" || t.value === ">>") {
      const file = tokens[i + 1];
      if (!file || file.kind !== "word") fail("bash: syntax error near unexpected token `newline'");
      cur.redirect = { op: t.value, file: (file as { value: string }).value };
      i++;
      continue;
    }
    if (t.value === "|") fail("bash: pipes are not supported by the simulator");
    if (t.value === "<") fail("bash: input redirection is not supported by the simulator");
    cur.next = t.value as Simple["next"];
    out.push(cur);
    cur = { words: [], redirect: null, next: null };
  }
  if (cur.words.length || cur.redirect) out.push(cur);
  return out.filter((s) => s.words.length || s.redirect);
}

/** Runs one line typed by the learner (possibly several commands joined with && or ;). */
export function runLine(repo: Repo, line: string): TranscriptEntry {
  const command = line.trim();
  let output = "";
  let error = false;
  let clear = false;
  try {
    const parts = parse(lex(command));
    let lastFailed = false;
    let skip = false;
    for (const part of parts) {
      if (!skip) {
        try {
          const res = exec(repo, part.words);
          if (res.clear) clear = true;
          let out = res.out;
          if (part.redirect) {
            const isGit = part.words[0] === "git";
            writeFile(repo, part.redirect.file, isGit && out && !out.endsWith("\n") ? `${out}\n` : out, part.redirect.op === ">>");
            out = "";
          }
          output += out && !out.endsWith("\n") ? `${out}\n` : out;
          lastFailed = false;
        } catch (e) {
          if (!(e instanceof GitError)) throw e;
          const text = [e.output, e.message].filter(Boolean).join("\n");
          output += text ? `${text}\n` : "";
          lastFailed = true;
          error = true;
        }
      }
      skip = (part.next === "&&" && lastFailed) || (part.next === "||" && !lastFailed);
      if (skip && part.next === "&&") lastFailed = true;
    }
  } catch (e) {
    if (!(e instanceof GitError)) throw e;
    output += `${e.message}\n`;
    error = true;
  }
  return { command, output: output.replace(/\n+$/, ""), error, ...(clear ? { clear } : {}) };
}

/** Lines of a script: blank lines and comments dropped, trailing-backslash continuations joined. */
export function scriptLines(script: string): string[] {
  const out: string[] = [];
  let pending = "";
  for (const raw of script.replace(/\r\n/g, "\n").split("\n")) {
    const line = pending + raw;
    if (/\\$/.test(line)) {
      pending = `${line.slice(0, -1)} `;
      continue;
    }
    pending = "";
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    out.push(trimmed);
  }
  if (pending.trim()) out.push(pending.trim());
  return out;
}

export const MAX_COMMANDS = 400;

/** Runs every line of `script` on `repo` and returns the transcript. */
export function runScript(repo: Repo, script: string): TranscriptEntry[] {
  const lines = scriptLines(script);
  if (lines.length > MAX_COMMANDS) return [{ command: "", output: `The script has more than ${MAX_COMMANDS} commands.`, error: true }];
  return lines.map((line) => runLine(repo, line));
}

/** A fresh, empty folder (not yet a repository). */
export const newRepo = () => new Repo();
