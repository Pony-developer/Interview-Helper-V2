import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

export const binaryDataModule: ModuleDef = {
  slug: "binary-data",
  title: L("Binary data, files and bits", "Бінарні дані, файли та біти"),
  slides: [
    lecture("typed-arrays", L("ArrayBuffer and typed arrays", "ArrayBuffer і типізовані масиви")),
    lecture("text-files-bits", L("Text, files and bit flags", "Текст, файли та бітові прапорці")),
    jsPractice({
      slug: "base64",
      title: L("Practice: Base64 by hand", "Практика: Base64 власноруч"),
      starter: `const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function toBase64(bytes) {
  return "";
}

function fromBase64(text) {
  return new Uint8Array(0);
}

for (const s of ["", "M", "Ma", "Man", "Hello, світ! 😀"]) {
  const encoded = toBase64(new TextEncoder().encode(s));
  const decoded = new TextDecoder().decode(fromBase64(encoded));
  console.log(JSON.stringify(encoded), decoded === s);
}
console.log(fromBase64("AP+A"));
`,
      solution: `const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function toBase64(bytes) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const left = bytes.length - i;
    const triple = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
    out += ALPHABET[(triple >> 18) & 63];
    out += ALPHABET[(triple >> 12) & 63];
    out += left > 1 ? ALPHABET[(triple >> 6) & 63] : "=";
    out += left > 2 ? ALPHABET[triple & 63] : "=";
  }
  return out;
}

function fromBase64(text) {
  const clean = text.replace(/=+$/, "");
  const out = new Uint8Array(Math.floor((clean.length * 6) / 8));
  let bits = 0;
  let count = 0;
  let pos = 0;
  for (const ch of clean) {
    bits = (bits << 6) | ALPHABET.indexOf(ch);
    count += 6;
    if (count >= 8) {
      count -= 8;
      out[pos++] = (bits >> count) & 255;
      bits &= (1 << count) - 1;
    }
  }
  return out;
}

for (const s of ["", "M", "Ma", "Man", "Hello, світ! 😀"]) {
  const encoded = toBase64(new TextEncoder().encode(s));
  const decoded = new TextDecoder().decode(fromBase64(encoded));
  console.log(JSON.stringify(encoded), decoded === s);
}
console.log(fromBase64("AP+A"));
`,
      expectedOutput: "\"\" true\n\"TQ==\" true\n\"TWE=\" true\n\"TWFu\" true\n\"SGVsbG8sINGB0LLRltGCISDwn5iA\" true\nUint8Array(3) [ 0, 255, 128 ]\n",
    }),
    jsPractice({
      slug: "permission-flags",
      title: L("Practice: Permissions in one number", "Практика: Права в одному числі"),
      starter: `class Permissions {
  static READ = 1;
  static WRITE = 2;
  static SHARE = 4;
  static ADMIN = 8;

  grant(...flags) {
    return this;
  }
  revoke(...flags) {
    return this;
  }
  toggle(flag) {
    return this;
  }
  has(...flags) {
    return false;
  }
  list() {
    return [];
  }
  get value() {
    return 0;
  }
  static from(number) {
    return new Permissions();
  }
}

const { READ, WRITE, SHARE, ADMIN } = Permissions;
const p = new Permissions().grant(READ, SHARE);
console.log(p.value, p.list());
console.log(p.has(READ), p.has(READ, WRITE), p.has(READ, SHARE));
p.revoke(READ, ADMIN).toggle(WRITE).toggle(SHARE);
console.log(p.value, p.list());
console.log(Permissions.from(13).list(), p.grant(WRITE).value);
`,
      solution: `class Permissions {
  static READ = 1;
  static WRITE = 2;
  static SHARE = 4;
  static ADMIN = 8;

  #value = 0;

  grant(...flags) {
    for (const flag of flags) this.#value |= flag;
    return this;
  }
  revoke(...flags) {
    for (const flag of flags) this.#value &= ~flag;
    return this;
  }
  toggle(flag) {
    this.#value ^= flag;
    return this;
  }
  has(...flags) {
    return flags.every((flag) => (this.#value & flag) === flag);
  }
  list() {
    return ["READ", "WRITE", "SHARE", "ADMIN"].filter((name) => this.has(Permissions[name])).map((name) => name.toLowerCase());
  }
  get value() {
    return this.#value;
  }
  static from(number) {
    const p = new Permissions();
    p.#value = number;
    return p;
  }
}

const { READ, WRITE, SHARE, ADMIN } = Permissions;
const p = new Permissions().grant(READ, SHARE);
console.log(p.value, p.list());
console.log(p.has(READ), p.has(READ, WRITE), p.has(READ, SHARE));
p.revoke(READ, ADMIN).toggle(WRITE).toggle(SHARE);
console.log(p.value, p.list());
console.log(Permissions.from(13).list(), p.grant(WRITE).value);
`,
      expectedOutput: "5 [ 'read', 'share' ]\ntrue false true\n2 [ 'write' ]\n[ 'read', 'share', 'admin' ] 2\n",
    }),
    jsPractice({
      slug: "binary-message",
      title: L("Practice: Pack a message into bytes", "Практика: Запакуйте повідомлення в байти"),
      starter: `function encode(player) {
  return new Uint8Array(0);
}

function decode(bytes) {
  return {};
}

const player = { id: 7, score: 1000, alive: true, shield: false, name: "Оля" };
const packet = encode(player);
console.log(packet);
console.log(decode(packet));
console.log(packet.length, "bytes instead of", JSON.stringify(player).length);
console.log(decode(encode({ id: 255, score: 65535, alive: false, shield: true, name: "" })));
`,
      solution: `function encode(player) {
  const name = new TextEncoder().encode(player.name);
  const bytes = new Uint8Array(5 + name.length);
  const view = new DataView(bytes.buffer);
  view.setUint8(0, player.id);
  view.setUint16(1, player.score);
  view.setUint8(3, (player.alive ? 1 : 0) | (player.shield ? 2 : 0));
  view.setUint8(4, name.length);
  bytes.set(name, 5);
  return bytes;
}

function decode(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset);
  const flags = view.getUint8(3);
  const length = view.getUint8(4);
  return {
    id: view.getUint8(0),
    score: view.getUint16(1),
    alive: (flags & 1) !== 0,
    shield: (flags & 2) !== 0,
    name: new TextDecoder().decode(bytes.subarray(5, 5 + length)),
  };
}

const player = { id: 7, score: 1000, alive: true, shield: false, name: "Оля" };
const packet = encode(player);
console.log(packet);
console.log(decode(packet));
console.log(packet.length, "bytes instead of", JSON.stringify(player).length);
console.log(decode(encode({ id: 255, score: 65535, alive: false, shield: true, name: "" })));
`,
      expectedOutput: "Uint8Array(11) [ 7, 3, 232, 1, 6, 208, 158, 208, 187, 209, 143 ]\n{ id: 7, score: 1000, alive: true, shield: false, name: 'Оля' }\n11 bytes instead of 62\n{ id: 255, score: 65535, alive: false, shield: true, name: '' }\n",
    }),
    quiz("binary-quiz", L("Quiz: Binary data", "Квіз: Бінарні дані"), [
      q(
        "overflow",
        L("What does this print?\n\n```js\nconst a = new Uint8Array(1);\na[0] = 257;\nconsole.log(a[0]);\n```", "Що це надрукує?\n\n```js\nconst a = new Uint8Array(1);\na[0] = 257;\nconsole.log(a[0]);\n```"),
        [
          L("`0`", "`0`"),
          L("`257`", "`257`"),
          L("`255`", "`255`"),
          L("`1`", "`1`"),
        ],
        "d",
      ),
      q(
        "same-buffer",
        L("What does this print?\n\n```js\nconst a = new Uint8Array([1, 2, 3]);\nconst b = a.subarray(1);\nb[0] = 9;\nconsole.log(a[1]);\n```", "Що це надрукує?\n\n```js\nconst a = new Uint8Array([1, 2, 3]);\nconst b = a.subarray(1);\nb[0] = 9;\nconsole.log(a[1]);\n```"),
        [
          L("`9`", "`9`"),
          L("`undefined`", "`undefined`"),
          L("`1`", "`1`"),
          L("`2`", "`2`"),
        ],
        "a",
      ),
      q(
        "utf8",
        L("How many bytes does `\"Їжак\"` take in UTF-8?", "Скільки байтів займає `\"Їжак\"` в UTF-8?"),
        [
          L("12", "12"),
          L("8", "8"),
          L("16", "16"),
          L("4", "4"),
        ],
        "b",
      ),
      q(
        "base64-secret",
        L("A password was sent \"encrypted with base64\". What is wrong?", "Пароль надіслали «зашифрованим у base64». Що не так?"),
        [
          L("Base64 loses data", "Base64 губить дані"),
          L("Nothing is wrong", "Усе гаразд"),
          L("Base64 works only for pictures", "Base64 працює лише для зображень"),
          L("Base64 isn't encryption", "Base64 — не шифрування"),
        ],
        "d",
        L("Base64 isn't encryption: anyone can decode it", "Base64 — не шифрування: розкодувати може будь-хто"),
      ),
      q(
        "flag-off",
        L("How do you switch off the `WRITE` flag in the number `rights`?", "Як вимкнути прапорець `WRITE` у числі `rights`?"),
        [
          L("`rights = !WRITE`", "`rights = !WRITE`"),
          L("`rights |= WRITE`", "`rights |= WRITE`"),
          L("`rights -= WRITE`, whatever it was", "`rights -= WRITE`, хоч би що там було"),
          L("`rights &= ~WRITE`", "`rights &= ~WRITE`"),
        ],
        "d",
      ),
      q(
        "shift-31",
        L("What does this print?\n\n```js\nconsole.log((1 << 31) < 0);\n```", "Що це надрукує?\n\n```js\nconsole.log((1 << 31) < 0);\n```"),
        [
          L("`undefined`", "`undefined`"),
          L("`NaN`", "`NaN`"),
          L("`true`", "`true`"),
          L("`false`", "`false`"),
        ],
        "c",
      ),
      q(
        "file-type",
        L("Why shouldn't a server trust `file.type`?", "Чому сервер не має довіряти `file.type`?"),
        [
          L("It contains a virus", "У ньому вірус"),
          L("It is always empty", "Він завжди порожній"),
          L("It is easy to fake", "Його легко підробити"),
          L("It is encrypted", "Його зашифровано"),
        ],
        "c",
        L("The browser guesses it from the extension, and it is easy to fake", "Браузер вгадує його за розширенням, і його легко підробити"),
      ),
    ]),
  ],
};
