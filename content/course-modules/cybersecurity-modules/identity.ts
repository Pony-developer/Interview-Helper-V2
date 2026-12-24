import type { ModuleDef } from "../types";
import { jsPractice, L, lecture, q, quiz } from "./shared";

const TOKEN_CASES = `
const TENANT = "8a1f2c3d-1111-4222-8333-944455566677";
const OTHER = "0b9e8d7c-2222-4333-8444-a55566677788";
const APP = "3c4d5e6f-aaaa-4bbb-8ccc-dddeeefff000";
const now = 1_800_000_000;
const config = { tenantId: TENANT, audience: "api://contoso-orders", requiredScope: "Orders.Read", requiredRole: "Orders.Sync", clockSkew: 300, now };
const v2 = (tid) => "https://login.microsoftonline.com/" + tid + "/v2.0";
const base = { iss: v2(TENANT), tid: TENANT, aud: "api://contoso-orders", nbf: now - 60, exp: now + 3600 };

const tokens = [
  { ...base, scp: "Orders.Read Orders.Write", preferred_username: "anna@contoso.com" },
  { ...base, iss: "https://sts.windows.net/" + TENANT + "/", roles: ["Orders.Sync"], azp: APP },
  { ...base, aud: "https://contoso.crm4.dynamics.com", scp: "user_impersonation", preferred_username: "anna@contoso.com" },
  { ...base, iss: v2(OTHER), tid: OTHER, scp: "Orders.Read", preferred_username: "mallory@fabrikam.com" },
  { ...base, iss: "https://login.evil.example/" + TENANT + "/v2.0", scp: "Orders.Read", preferred_username: "anna@contoso.com" },
  { ...base, exp: now - 120, scp: "Orders.Read", preferred_username: "bohdan@contoso.com" },
  { ...base, exp: now - 600, scp: "Orders.Read", preferred_username: "bohdan@contoso.com" },
  { ...base, nbf: now + 900, scp: "Orders.Read", preferred_username: "chen@contoso.com" },
  { ...base, scp: "User.Read", preferred_username: "dana@contoso.com" },
  { ...base, aud: ["api://other", "api://contoso-orders"], roles: ["Orders.Read"], azp: APP },
  { ...base, azp: APP },
];

for (const claims of tokens) console.log(check(claims, config));
`;

export const identityModule: ModuleDef = {
  slug: "sec-identity",
  title: L("Identity: OAuth 2.0, OpenID Connect and Entra ID", "Ідентичність: OAuth 2.0, OpenID Connect та Entra ID"),
  slides: [
    lecture("oauth-oidc", L("OAuth 2.0 and OpenID Connect without the confusion", "OAuth 2.0 та OpenID Connect без плутанини")),
    lecture("entra-dataverse", L("Entra ID, application users and Dataverse authentication", "Entra ID, користувачі застосунків і автентифікація в Dataverse")),
    lecture("identity-attacks", L("How sign-ins are attacked today, and which policy stops what", "Як сьогодні атакують вхід і яка політика що зупиняє")),
    jsPractice({
      slug: "token-claims",
      title: L("Practice: Validate the claims of an access token", "Практика: Перевірте твердження токена доступу"),
      starter: `function check(claims, config) {
  return claims.exp > config.now ? "OK" : "rejected: expired";
}
` + TOKEN_CASES,
      solution: `function check(claims, config) {
  const { tenantId, audience, requiredScope, requiredRole, clockSkew, now } = config;
  if (claims.tid !== tenantId) return "rejected: wrong tenant";
  const issuers = ["https://login.microsoftonline.com/" + tenantId + "/v2.0", "https://sts.windows.net/" + tenantId + "/"];
  if (!issuers.includes(claims.iss)) return "rejected: wrong issuer";
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(audience)) return "rejected: wrong audience";
  if (typeof claims.exp !== "number" || claims.exp + clockSkew <= now) return "rejected: expired";
  if (typeof claims.nbf === "number" && claims.nbf - clockSkew > now) return "rejected: not yet valid";
  if (typeof claims.scp === "string") {
    if (!claims.scp.split(" ").includes(requiredScope)) return "rejected: missing scope " + requiredScope;
    return "OK user " + claims.preferred_username;
  }
  if (Array.isArray(claims.roles)) {
    if (!claims.roles.includes(requiredRole)) return "rejected: missing role " + requiredRole;
    return "OK app " + claims.azp;
  }
  return "rejected: no permissions in token";
}
` + TOKEN_CASES,
      expectedOutput: "OK user anna@contoso.com\nOK app 3c4d5e6f-aaaa-4bbb-8ccc-dddeeefff000\nrejected: wrong audience\nrejected: wrong tenant\nrejected: wrong issuer\nOK user bohdan@contoso.com\nrejected: expired\nrejected: not yet valid\nrejected: missing scope Orders.Read\nrejected: missing role Orders.Sync\nrejected: no permissions in token\n",
    }),
    quiz("identity-quiz", L("Quiz: OAuth, OpenID Connect and Entra ID", "Квіз: OAuth, OpenID Connect та Entra ID"), [
      q(
        "flow-spa",
        L(
          "A single-page app signs users in and calls the Dataverse Web API. Which flow should it use?",
          "Односторінковий застосунок виконує вхід користувачів і викликає Web API Dataverse. Який потік йому використати?",
        ),
        [
          L("Implicit flow", "Implicit flow"),
          L("Authorization code flow with PKCE", "Authorization code flow з PKCE"),
          L("Resource owner password credentials", "Resource owner password credentials"),
          L("Client credentials with a secret in the JavaScript bundle", "Client credentials із секретом у JavaScript-бандлі"),
        ],
        "b",
      ),
      q(
        "id-vs-access",
        L("What is the ID token of OpenID Connect for?", "Для чого потрібен ID-токен OpenID Connect?"),
        [
          L("To call APIs", "Щоб викликати API"),
          L("To tell the client app who signed in", "Щоб повідомити застосунку, хто увійшов"),
          L("To refresh access tokens", "Щоб оновлювати токени доступу"),
          L("To encrypt the session cookie", "Щоб шифрувати сесійну cookie"),
        ],
        "b",
        L("To tell the client app who signed in; it isn't sent to APIs", "Щоб повідомити клієнтському застосунку, хто увійшов; в API його не надсилають"),
      ),
      q(
        "aud",
        L(
          "Your Azure Function receives a valid, signed token from your tenant, but its `aud` is the Dataverse URL. What should it do?",
          "Ваша Azure Function отримує чинний підписаний токен із вашого тенанта, але його `aud` — URL Dataverse. Що їй робити?",
        ),
        [
          L("Accept it: the signature is valid", "Прийняти: підпис чинний"),
          L("Reject it", "Відхилити"),
          L("Accept it if the user is an admin", "Прийняти, якщо користувач — адміністратор"),
          L("Forward it to Dataverse to check", "Переслати в Dataverse для перевірки"),
        ],
        "b",
        L("Reject it: the token was issued for another resource", "Відхилити: токен видано для іншого ресурсу"),
      ),
      q(
        "s2s",
        L(
          "Which credentials are preferred for a server-to-server integration with Dataverse running in Azure? (choose all)",
          "Яким обліковим даним віддають перевагу для серверної інтеграції з Dataverse, що працює в Azure? (оберіть усі)",
        ),
        [
          L("A managed identity", "Керовану ідентичність"),
          L("A certificate kept in Key Vault", "Сертифікат, що зберігається в Key Vault"),
          L("The username and password of a licensed admin", "Логін і пароль ліцензованого адміністратора"),
          L("A client secret pasted into the app settings for ever", "Секрет клієнта, назавжди вставлений у налаштування застосунку"),
        ],
        ["a", "b"],
      ),
      q(
        "scp-roles",
        L(
          "A token has a `roles` claim and no `scp` claim. What does that usually mean in Entra ID?",
          "Токен має твердження `roles` і не має `scp`. Що це зазвичай означає в Entra ID?",
        ),
        [
          L("The app called with its own identity", "Застосунок діяв від свого імені"),
          L("A user signed in with MFA", "Користувач увійшов з MFA"),
          L("The token is broken", "Токен зламаний"),
          L("The token is an ID token", "Це ID-токен"),
        ],
        "a",
        L("The app called with its own identity (application permissions)", "Застосунок викликав від власного імені (дозволи застосунку)"),
      ),
      q(
        "device-code",
        L(
          "An employee enters a code from a \"Teams invitation\" on the real Microsoft page and passes MFA. Minutes later someone else reads their mail. What would have stopped it?",
          "Працівник вводить код із «запрошення в Teams» на справжній сторінці Microsoft і проходить MFA. За кілька хвилин хтось інший читає його пошту. Що це зупинило б?",
        ),
        [
          L("A longer password that is changed every month", "Довший пароль, який змінюють щомісяця"),
          L("SMS codes instead of an authenticator app", "Коди з SMS замість застосунку-автентифікатора"),
          L("A spelling check of the sign-in page's address", "Перевірка адреси сторінки входу"),
          L("Blocking device code flow in Conditional Access", "Блокування device code flow у Conditional Access"),
        ],
        "d",
        L("The page and the MFA were real, but the tokens went to the attacker's device, which had started the sign-in", "Сторінка й MFA були справжні, але токени отримав пристрій зловмисника, який почав цей вхід"),
      ),
      q(
        "consent",
        L(
          "A user approved a malicious app that reads their mail and Dataverse data. Their password has been reset. What else is needed?",
          "Користувач схвалив шкідливий застосунок, що читає його пошту й дані Dataverse. Пароль уже скинули. Що ще потрібно?",
        ),
        [
          L("Remove the consent and the app", "Забрати згоду й застосунок"),
          L("Nothing: the reset removes all access", "Нічого: скидання забирає весь доступ"),
          L("Clear the browser's cookies", "Очистити cookie браузера"),
          L("Move the user to another business unit", "Перевести користувача в інший бізнес-підрозділ"),
        ],
        "a",
        L("The app has its own tokens. Afterwards restrict user consent to verified publishers and low-impact permissions.", "Застосунок має власні токени. Після цього обмежте згоду користувачів перевіреними видавцями й дозволами з низьким впливом."),
      ),
    ]),
  ],
};
