import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const SCAN_CASES = `
const files = [
  {
    path: "Integration/local.settings.json",
    content: [
      "{",
      '  "Dataverse": "AuthType=ClientSecret;Url=https://contoso.crm4.dynamics.com;ClientId=3c4d5e6f-aaaa-4bbb-8ccc-dddeeefff000;ClientSecret=Xy8Q~f3kLmN0pQrStUvWx",',
      '  "Storage": "DefaultEndpointsProtocol=https;AccountName=contosodata;AccountKey=bX9vZ2V0aGVyLW5vdC1yZWFs==;EndpointSuffix=core.windows.net"',
      "}",
    ].join("\\n"),
  },
  {
    path: "Plugins/ErpClient.cs",
    content: [
      "// The secret comes from an environment variable of type Secret (Key Vault)",
      'var secret = GetEnvironmentSecret("contoso_ErpClientSecret");',
      'private const string ApiKey = "sk_live_51HxQ2eZvKYlo2C";',
    ].join("\\n"),
  },
  {
    path: "WebResources/contoso_/scripts/account.js",
    content: ['const password = "";', 'const apiKey = "<your-api-key>";', 'const token = "#{ErpToken}#";'].join("\\n"),
  },
  {
    path: "Pipelines/deploy.yml",
    content: [
      "steps:",
      "- script: pac auth create --applicationId $(ClientId) --clientSecret $(ClientSecret) --tenant $(TenantId)",
      "  env:",
      '    SB: "Endpoint=sb://contoso.servicebus.windows.net/;SharedAccessKeyName=send;SharedAccessKey=K3yV4lu3+abc/def=="',
      '    DB: "Server=sql.contoso.com;Database=staging;User Id=sync;Password=Summer2026!"',
    ].join("\\n"),
  },
  { path: "certs/signing.pem", content: "-----BEGIN RSA PRIVATE KEY-----\\nMIIEowIBAAKCAQEA\\n-----END RSA PRIVATE KEY-----" },
  { path: "docs/README.md", content: "Set ClientSecret=<from-key-vault> in your local settings.\\nNever commit Password=... values." },
];

const mask = (value) => value.slice(0, 4) + "… (" + value.length + " chars)";
const findings = scan(files);
for (const f of findings) console.log(f.path + ":" + f.line + " " + f.kind + ": " + mask(f.value));
console.log(findings.length + " finding(s) in " + new Set(findings.map((f) => f.path)).size + " file(s)");
`;

export const cryptoSecretsModule: ModuleDef = {
  slug: "sec-crypto-secrets",
  title: L("Cryptography and secrets", "Криптографія та секрети"),
  slides: [
    lecture("crypto-basics", L("Hashing, encryption, signatures and TLS for developers", "Хешування, шифрування, підписи й TLS для розробника")),
    lecture("secrets-management", L("Secrets in Dynamics 365 solutions: Key Vault, environment variables, secure configuration", "Секрети в рішеннях Dynamics 365: Key Vault, змінні середовища, захищена конфігурація")),
    jsPractice({
      slug: "secret-scanner",
      title: L("Practice: A secret scanner for the repository", "Практика: Сканер секретів для репозиторію"),
      starter: `function scan(files) {
  return [];
}
` + SCAN_CASES,
      solution: `const RULES = [
  { kind: "client secret in connection string", re: /ClientSecret=([^;"\\s]+)/g },
  { kind: "password in connection string", re: /Password=([^;"\\s]+)/g },
  { kind: "storage account key", re: /AccountKey=([^;"\\s]+)/g },
  { kind: "SAS key", re: /SharedAccessKey=([^;"\\s]+)/g },
  { kind: "private key", re: /-----BEGIN ([A-Z ]*PRIVATE KEY)-----/g },
  { kind: "hard-coded secret", re: /(?:secret|password|api[_-]?key|token)\\s*[:=]\\s*["']([^"']+)["']/gi },
];

const PLACEHOLDER = /^(<.*>|\\$\\(.*\\)|#\\{.*\\}#|\\$\\{.*\\}|\\{\\{.*\\}\\}|\\.{3}|\\*+)$/;

function scan(files) {
  const findings = [];
  for (const file of files) {
    file.content.split("\\n").forEach((text, i) => {
      for (const rule of RULES) {
        for (const match of text.matchAll(rule.re)) {
          const value = match[1];
          if (!value || PLACEHOLDER.test(value)) continue;
          findings.push({ path: file.path, line: i + 1, kind: rule.kind, value });
        }
      }
    });
  }
  return findings;
}
` + SCAN_CASES,
      expectedOutput: "Integration/local.settings.json:2 client secret in connection string: Xy8Q… (21 chars)\nIntegration/local.settings.json:3 storage account key: bX9v… (26 chars)\nPlugins/ErpClient.cs:3 hard-coded secret: sk_l… (23 chars)\nPipelines/deploy.yml:4 SAS key: K3yV… (18 chars)\nPipelines/deploy.yml:5 password in connection string: Summ… (11 chars)\ncerts/signing.pem:1 private key: RSA … (15 chars)\n6 finding(s) in 4 file(s)\n",
    }),
    quiz("crypto-secrets-quiz", L("Quiz: Cryptography and secrets", "Квіз: Криптографія та секрети"), [
      q(
        "base64",
        L("A config table stores API keys in Base64 \"to keep them secret\". What is wrong?", "Таблиця конфігурації зберігає API-ключі в Base64, «щоб вони були секретними». Що не так?"),
        [
          L("Nothing, Base64 is encryption", "Нічого, Base64 — це шифрування"),
          L("Base64 is an encoding", "Base64 — це кодування"),
          L("Base64 makes the values too long", "Base64 робить значення задовгими"),
          L("Base64 can't store binary data", "Base64 не може зберігати двійкові дані"),
        ],
        "b",
        L("Base64 is an encoding: anyone can decode it without a key", "Base64 — це кодування: будь-хто може розкодувати його без ключа"),
      ),
      q(
        "passwords",
        L("How should a custom portal store user passwords if it ever has to?", "Як власний портал має зберігати паролі користувачів, якщо вже мусить?"),
        [
          L("AES encryption with a key in the code", "Шифрування AES із ключем у коді"),
          L("SHA-256 of the password", "SHA-256 від пароля"),
          L("A slow, salted password hash", "Повільний хеш паролів із сіллю"),
          L("Plain text in a secured column", "Відкритим текстом у захищеному стовпці"),
        ],
        "c",
        L("A slow, salted password hash: Argon2id, bcrypt, scrypt or PBKDF2", "Повільний хеш паролів із сіллю: Argon2id, bcrypt, scrypt чи PBKDF2"),
      ),
      q(
        "secure-config",
        L(
          "Where should a plug-in read the client secret of an external API from? (choose all)",
          "Звідки плагіну читати секрет клієнта зовнішнього API? (оберіть усі)",
        ),
        [
          L("An environment variable of type Secret backed by Azure Key Vault", "Зі змінної середовища типу Secret, що спирається на Azure Key Vault"),
          L("The secure configuration of the plug-in step", "Із захищеної конфігурації кроку плагіна"),
          L("A constant in the plug-in assembly", "З константи в збірці плагіна"),
          L("The unsecure configuration, exported with the solution", "Із незахищеної конфігурації, що експортується з рішенням"),
        ],
        ["a", "b"],
      ),
      q(
        "hmac",
        L("A webhook receiver must check that a message comes from the sender and wasn't changed. What fits?", "Отримувач вебхука має перевірити, що повідомлення від відправника й не змінене. Що підходить?"),
        [
          L("An HMAC with a shared secret", "HMAC зі спільним секретом"),
          L("An MD5 of the body sent next to it", "MD5 від тіла, надісланий поруч"),
          L("Checking the sender's IP only", "Лише перевірка IP відправника"),
          L("Base64 of the body", "Base64 від тіла"),
        ],
        "a",
        L("An HMAC-SHA256 of the body with a shared secret, compared in constant time", "HMAC-SHA256 від тіла зі спільним секретом, порівняний за сталий час"),
      ),
      q(
        "leaked",
        L("A client secret was pushed to a public Git repository and removed an hour later. What must happen?", "Секрет клієнта потрапив у публічний Git-репозиторій і його прибрали за годину. Що треба зробити?"),
        [
          L("Nothing: it's gone from the latest commit", "Нічого: в останньому коміті його вже немає"),
          L("Rewrite the history and you're done", "Переписати історію — і готово"),
          L("Rotate it and check the logs", "Замінити його й перевірити журнали"),
          L("Make the repository private", "Зробити репозиторій приватним"),
        ],
        "c",
        L("Revoke and rotate the secret, then check the sign-in and audit logs for its use", "Відкликати й замінити секрет, потім перевірити журнали входів і аудиту на його використання"),
      ),
    ]),
  ],
};
