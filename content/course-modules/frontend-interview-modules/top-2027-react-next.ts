import type { SlideDef } from "../types";
import { question } from "./quiz";

/** Questions 33–38 of the 2027 list: React. */
export const top2027ReactQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-react-quiz",
  title: { en: "React", uk: "React" },
  questions: [
    question(
      "suspense",
      ["Which statements about `<Suspense>` are true?", "Які твердження про `<Suspense>` правильні?"],
      [
        ["The nearest `<Suspense>` boundary above the suspended component catches it, so you choose where the loading state appears", "Призупинений компонент перехоплює найближча межа `<Suspense>` над ним, тож ви обираєте, де з'явиться стан завантаження"],
        ["With transitions (`startTransition`), React can keep showing the old UI instead of the fallback", "З переходами (`startTransition`) React може й далі показувати старий UI замість fallback"],
        ["It detects data fetched in `useEffect` and shows the fallback automatically", "Він помічає дані, завантажені в `useEffect`, і автоматично показує fallback"],
        ["It shows its `fallback` while a component inside it is suspended: a `React.lazy` component loading, or data read with `use(promise)` or a Suspense-enabled library", "Він показує `fallback`, поки компонент усередині призупинений: вантажиться компонент із `React.lazy` чи дані, прочитані через `use(promise)` або бібліотеку з підтримкою Suspense"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "portals",
      ["Which statements about `createPortal` are true?", "Які твердження про `createPortal` правильні?"],
      [
        ["`createPortal(children, document.body)` renders children into another DOM node, out of the parent's `overflow: hidden` and stacking context", "`createPortal(children, document.body)` рендерить дітей в інший DOM-вузол, поза `overflow: hidden` і контекстом накладання батька"],
        ["The portal stays in the React tree: context works, and events bubble to React parents, not to DOM parents", "Портал лишається в дереві React: контекст працює, а події спливають до React-батьків, а не до DOM-батьків"],
        ["A modal built on a portal still needs focus management, `Escape` to close, `role=\"dialog\"` and `aria-modal`, or the native `<dialog>`", "Модальному вікну на порталі все одно потрібні керування фокусом, закриття через `Escape`, `role=\"dialog\"` і `aria-modal` або нативний `<dialog>`"],
        ["Components rendered in a portal lose their state on every render", "Компоненти в порталі втрачають стан під час кожного рендеру"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "useref-vs-usestate",
      ["How does `useRef` differ from `useState`?", "Чим `useRef` відрізняється від `useState`?"],
      [
        ["A ref resets on every render", "Ref скидається під час кожного рендеру"],
        ["`useRef` works only for DOM elements", "`useRef` працює лише для DOM-елементів"],
        ["They are the same, but `useRef` is faster", "Вони однакові, але `useRef` швидший"],
        ["Changing a ref doesn't re-render", "Зміна ref не викликає рендеру"],
      ],
      "d",
      [
          "Both keep a value between renders, but changing `ref.current` doesn't re-render the component; use state for what the UI shows, and a ref for DOM nodes, timer ids and other values the render doesn't read",
          "Обидва зберігають значення між рендерами, але зміна `ref.current` не спричиняє перерендеру; стан — для того, що показує UI, а ref — для DOM-вузлів, id таймерів та інших значень, яких рендер не читає",
        ],
    ),
    question(
      "react-compiler",
      ["What does the React Compiler do?", "Що робить React Compiler?"],
      [
        ["At build time it memoizes components and values automatically", "Під час збирання автоматично мемоїзує компоненти й значення"],
        ["It turns class components into function components", "Перетворює класові компоненти на функціональні"],
        ["It compiles React to WebAssembly", "Компілює React у WebAssembly"],
        ["It replaces the virtual DOM with direct DOM updates", "Замінює віртуальний DOM прямими оновленнями DOM"],
      ],
      "a",
      [
          "At build time it memoizes components and values automatically, so most manual `useMemo`, `useCallback` and `memo` become unnecessary; it relies on the code following the Rules of React and skips components that break them",
          "Під час збирання автоматично мемоїзує компоненти й значення, тож більшість ручних `useMemo`, `useCallback` і `memo` стають непотрібними; він покладається на те, що код дотримується правил React, і пропускає компоненти, які їх порушують",
        ],
    ),
    question(
      "debounced-search",
      ["Which parts belong in a React search box with debounce?", "Що має бути в React-полі пошуку з debounce?"],
      [
        ["Fetch only when the debounced value changes, and skip empty or too short queries", "Робити запит лише коли змінюється значення з debounce, і пропускати порожні чи надто короткі запити"],
        ["Cancel the previous request with `AbortController` or ignore its result, so an old response can't overwrite a newer one", "Скасовувати попередній запит через `AbortController` або ігнорувати його результат, щоб стара відповідь не перезаписала новішу"],
        ["Send a request on every keystroke and sort the responses by arrival time", "Надсилати запит на кожне натискання клавіші й сортувати відповіді за часом надходження"],
        ["Keep the input value in state so typing stays instant, and derive a debounced value (a `useDebounce` hook with `setTimeout` cleared in the effect cleanup)", "Тримати значення поля в стані, щоб введення лишалося миттєвим, і виводити з нього значення з debounce (хук `useDebounce` із `setTimeout`, який очищують у cleanup ефекту)"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "fast-tab-switching",
      ["The user switches tabs quickly, and each tab loads its own data. How do you avoid wasted requests and wrong data on screen?", "Користувач швидко перемикає вкладки, і кожна вкладка вантажить свої дані. Як уникнути зайвих запитів і чужих даних на екрані?"],
      [
        ["Disable the tabs until the request finishes", "Блокувати вкладки, доки запит не завершиться"],
        ["Abort the previous tab's request in the effect cleanup", "Скасовувати запит попередньої вкладки в cleanup ефекту"],
        ["Load the data for all tabs on every switch", "Вантажити дані всіх вкладок під час кожного перемикання"],
        ["Add `setTimeout(fetch, 1000)` so requests finish in order", "Додати `setTimeout(fetch, 1000)`, щоб запити завершувалися по порядку"],
      ],
      "b",
      [
          "Abort the previous tab's request in the effect cleanup (`AbortController`), cache results per tab key so returning to a tab doesn't refetch, or let a library such as TanStack Query do both",
          "Скасовувати запит попередньої вкладки в cleanup ефекту (`AbortController`), кешувати результати за ключем вкладки, щоб повернення на неї не робило новий запит, або доручити обидва завдання бібліотеці на кшталт TanStack Query",
        ],
    ),
  ],
};

/** Questions 39–47 of the 2027 list: Next.js basics and routing. */
export const top2027NextRoutingQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-next-routing-quiz",
  title: { en: "Next.js: basics and routing", uk: "Next.js: основи та маршрутизація" },
  questions: [
    question(
      "what-is-next",
      ["What does Next.js add on top of a plain React app?", "Що Next.js додає до звичайного React-застосунку?"],
      [
        ["File-based routing with nested layouts", "Маршрутизацію на основі файлів із вкладеними layout-ами"],
        ["Server rendering, static generation, streaming and React Server Components", "Рендеринг на сервері, статичну генерацію, стримінг і React Server Components"],
        ["Server-side code in the same project: Route Handlers and Server Functions", "Серверний код у тому самому проєкті: Route Handlers і Server Functions"],
        ["A built-in global state manager that replaces Redux", "Вбудований глобальний менеджер стану, що замінює Redux"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "pages-vs-app-router",
      ["Which statements about the Pages Router and the App Router are true?", "Які твердження про Pages Router і App Router правильні?"],
      [
        ["The App Router has no layouts", "В App Router немає layout-ів"],
        ["The App Router lives in `app/` and makes components Server Components by default", "App Router живе в `app/` і робить компоненти Server Components за замовчуванням"],
        ["The Pages Router lives in `pages/` and loads data with `getServerSideProps` and `getStaticProps`", "Pages Router живе в `pages/` і завантажує дані через `getServerSideProps` і `getStaticProps`"],
        ["Both can exist in one project, which allows an incremental migration", "Обидва можуть бути в одному проєкті, що дає змогу мігрувати поступово"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "dynamic-routes",
      ["Which URLs does `app/docs/[...slug]/page.tsx` match?", "Які URL збігаються з `app/docs/[...slug]/page.tsx`?"],
      [
        ["Any URL of the site", "Будь-яку URL сайту"],
        ["Only `/docs`", "Лише `/docs`"],
        ["`/docs/a` and `/docs/a/b/c`", "`/docs/a` і `/docs/a/b/c`"],
        ["Only `/docs/[...slug]` literally", "Лише буквально `/docs/[...slug]`"],
      ],
      "c",
      [
          "`/docs/a` and `/docs/a/b/c`, with `slug` as `['a', 'b', 'c']`, but not `/docs` itself; the optional `[[...slug]]` also matches `/docs`; in current Next.js `params` is a promise that you `await`",
          "`/docs/a` і `/docs/a/b/c`, де `slug` — `['a', 'b', 'c']`, але не сам `/docs`; необов'язковий `[[...slug]]` збігається й із `/docs`; у сучасному Next.js `params` — це проміс, який треба `await`",
        ],
    ),
    question(
      "route-groups",
      ["What are route groups such as `app/(marketing)/about/page.tsx` for?", "Для чого групи маршрутів на кшталт `app/(marketing)/about/page.tsx`?"],
      [
        ["They make the route private", "Вони роблять маршрут приватним"],
        ["They create the URL `/(marketing)/about`", "Вони створюють URL `/(marketing)/about`"],
        ["They group API endpoints", "Вони групують API-ендпоінти"],
        ["The folder in parentheses is left out of the URL", "Тека в дужках не потрапляє в URL"],
      ],
      "d",
      ["The folder in parentheses is left out of the URL (the page is `/about`), so you can organize routes and give a group its own layout", "Тека в дужках не потрапляє в URL (сторінка — `/about`), тож можна впорядкувати маршрути й дати групі власний layout"],
    ),
    question(
      "layout-vs-template",
      ["How does `template.tsx` differ from `layout.tsx`?", "Чим `template.tsx` відрізняється від `layout.tsx`?"],
      [
        ["A template is rendered only on the client", "Template рендериться лише на клієнті"],
        ["A layout can't contain other components", "Layout не може містити інші компоненти"],
        ["There is no difference", "Різниці немає"],
        ["A template gets a new instance on navigation", "Template отримує новий екземпляр при навігації"],
      ],
      "d",
      [
          "A layout persists across navigation between its child pages and keeps its state; a template gets a new instance on every navigation, so its state resets and its effects run again",
          "Layout зберігається під час навігації між дочірніми сторінками й тримає свій стан; template отримує новий екземпляр під час кожної навігації, тож його стан скидається, а ефекти запускаються знову",
        ],
    ),
    question(
      "loading-error",
      ["Which statements about `loading.tsx` and `error.tsx` are true?", "Які твердження про `loading.tsx` і `error.tsx` правильні?"],
      [
        ["`loading.tsx` wraps the segment's page in a `<Suspense>` boundary and is shown instantly while it loads", "`loading.tsx` обгортає сторінку сегмента в межу `<Suspense>` і показується одразу, поки вона вантажиться"],
        ["`error.tsx` is an error boundary for its segment, so it must be a Client Component (`'use client'`)", "`error.tsx` — межа помилок для свого сегмента, тож він має бути Client Component (`'use client'`)"],
        ["`error.tsx` gets the error and a function to retry rendering the segment", "`error.tsx` отримує помилку й функцію, щоб повторити рендеринг сегмента"],
        ["`error.tsx` also catches errors thrown in the root layout of the same folder", "`error.tsx` ловить і помилки, кинуті в кореневому layout тієї ж теки"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "notfound-redirect",
      ["Which statements about `notFound()` and `redirect()` are true?", "Які твердження про `notFound()` і `redirect()` правильні?"],
      [
        ["`redirect('/login')` works in Server Components, Server Actions and Route Handlers", "`redirect('/login')` працює в Server Components, Server Actions і Route Handlers"],
        ["Both work by throwing a special error, so don't call them inside a `try` whose `catch` swallows it", "Обидва працюють, кидаючи спеціальну помилку, тож не викликайте їх усередині `try`, чий `catch` її поглине"],
        ["`redirect()` returns a promise you must `await`", "`redirect()` повертає проміс, який треба `await`"],
        ["`notFound()` stops rendering and shows the nearest `not-found.tsx` with a 404 status", "`notFound()` зупиняє рендеринг і показує найближчий `not-found.tsx` зі статусом 404"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "route-handlers",
      ["What are Route Handlers?", "Що таке Route Handlers?"],
      [
        ["React components that render routes", "React-компоненти, що рендерять маршрути"],
        ["HTTP endpoints exported from `route.ts`", "HTTP-ендпоінти, експортовані з `route.ts`"],
        ["Client-side hooks for navigation", "Клієнтські хуки для навігації"],
        ["Config entries in `next.config.ts`", "Записи конфігурації в `next.config.ts`"],
      ],
      "b",
      [
          "Files `route.ts` that export functions named after HTTP methods (`GET`, `POST`…) taking a Web `Request` and returning a `Response`: endpoints for webhooks, other clients and anything that isn't a page",
          "Файли `route.ts`, що експортують функції з назвами HTTP-методів (`GET`, `POST`…), які приймають Web `Request` і повертають `Response`: ендпоінти для вебхуків, інших клієнтів і всього, що не є сторінкою",
        ],
    ),
    question(
      "proxy",
      ["Which statements about Proxy (`proxy.ts`, called Middleware before Next.js 16) are true?", "Які твердження про Proxy (`proxy.ts`, до Next.js 16 — Middleware) правильні?"],
      [
        ["It is the right place for full authorization and slow database queries", "Це правильне місце для повної авторизації й повільних запитів до бази даних"],
        ["It runs before a request is handled and can redirect, rewrite, change headers or respond directly", "Він виконується до обробки запиту й може перенаправити, переписати URL, змінити заголовки чи відповісти сам"],
        ["A `matcher` in its config limits which paths it runs for", "`matcher` у його конфігурації обмежує шляхи, для яких він запускається"],
        ["It suits quick optimistic checks, such as redirecting users without a session cookie", "Він підходить для швидких оптимістичних перевірок, як-от перенаправлення користувачів без сесійної cookie"],
      ],
      ["b", "c", "d"],
    ),
  ],
};

/** Questions 48–55 of the 2027 list: Next.js rendering and Server Components. */
export const top2027NextRenderingQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-next-rendering-quiz",
  title: { en: "Next.js: rendering and Server Components", uk: "Next.js: рендеринг і серверні компоненти" },
  questions: [
    question(
      "server-vs-client-components",
      ["Which statements about Server and Client Components are true?", "Які твердження про Server і Client Components правильні?"],
      [
        ["Client Components are needed for state, effects, event handlers and browser APIs", "Client Components потрібні для стану, ефектів, обробників подій і API браузера"],
        ["`'use client'` marks a boundary: that file and everything it imports go into the client bundle", "`'use client'` позначає межу: цей файл і все, що він імпортує, потрапляє в клієнтський бандл"],
        ["Client Components render only in the browser and are never pre-rendered to HTML", "Client Components рендеряться лише в браузері й ніколи не пререндеряться в HTML"],
        ["Server Components run only on the server, can be `async`, read the database and secrets directly, and send no JavaScript of their own to the browser", "Server Components виконуються лише на сервері, можуть бути `async`, напряму читати базу даних і секрети та не надсилають у браузер власного JavaScript"],
      ],
      ["a", "b", "d"],
    ),
    question(
      "use-server",
      ["What does `'use server'` do?", "Що робить `'use server'`?"],
      [
        ["It marks a component as a Server Component", "Позначає компонент як Server Component"],
        ["It lets the client call an async server function", "Дозволяє клієнту викликати асинхронну серверну функцію"],
        ["It hides the file from the bundle without any other effect", "Ховає файл від бандла без жодного іншого ефекту"],
        ["It runs the function at build time", "Запускає функцію під час збирання"],
      ],
      "b",
      [
          "It marks an async function (or every export of a file) as a Server Function: the client can call it, and the call becomes a network request to the server",
          "Позначає асинхронну функцію (або всі експорти файлу) як Server Function: клієнт може її викликати, і виклик стає мережевим запитом до сервера",
        ],
    ),
    question(
      "hooks-in-server-components",
      ["Can a Server Component call `useState` or `useEffect`?", "Чи може Server Component викликати `useState` чи `useEffect`?"],
      [
        ["No, it has no state or effects", "Ні, він не має стану й ефектів"],
        ["Yes, if the component is `async`", "Так, якщо компонент `async`"],
        ["Yes, all hooks work the same on the server", "Так, усі хуки працюють на сервері так само"],
        ["Only `useEffect`", "Лише `useEffect`"],
      ],
      "a",
      [
          "No: a Server Component renders once per request with no state, effects or event handlers; it loads data with `await`, and the interactive part moves into a Client Component",
          "Ні: Server Component рендериться один раз на запит, без стану, ефектів і обробників подій; дані він завантажує через `await`, а інтерактивна частина переходить у Client Component",
        ],
    ),
    question(
      "pass-functions",
      ["A Server Component renders `<Button onClick={() => save()} />`, where `Button` is a Client Component. What happens?", "Server Component рендерить `<Button onClick={() => save()} />`, де `Button` — Client Component. Що станеться?"],
      [
        ["It works like in a normal React app", "Усе працює, як у звичайному React-застосунку"],
        ["It fails: a function can't be serialized", "Буде помилка: функцію не можна серіалізувати"],
        ["The function runs on the server when the button is clicked", "Функція виконується на сервері, коли клацають кнопку"],
        ["Next.js silently drops the prop", "Next.js мовчки відкидає пропс"],
      ],
      "b",
      [
          "It fails: props passed to Client Components must be serializable, and a plain function isn't; pass a Server Function (`'use server'`) or move the handler into the Client Component",
          "Буде помилка: пропси, що передаються в Client Components, мають бути серіалізовними, а звичайна функція такою не є; передайте Server Function (`'use server'`) або перенесіть обробник у Client Component",
        ],
    ),
    question(
      "server-client-composition",
      ["How can a Client Component show a Server Component inside it?", "Як Client Component може показати всередині Server Component?"],
      [
        ["It is impossible", "Це неможливо"],
        ["By receiving it as `children` from the server", "Отримавши його як `children` із сервера"],
        ["By calling it as a function in `useEffect`", "Викликавши його як функцію в `useEffect`"],
        ["By importing the Server Component directly", "Імпортувавши Server Component напряму"],
      ],
      "b",
      [
          "A Server Component parent passes it as `children` or another prop: `<Modal><Cart /></Modal>`; the server renders `Cart`, and the client `Modal` places the result",
          "Батьківський Server Component передає його як `children` чи інший пропс: `<Modal><Cart /></Modal>`; сервер рендерить `Cart`, а клієнтський `Modal` розміщує результат",
        ],
    ),
    question(
      "streaming",
      ["What is streaming in Next.js?", "Що таке стримінг у Next.js?"],
      [
        ["Rendering the page in the browser only", "Рендеринг сторінки лише в браузері"],
        ["Video playback support", "Підтримка відтворення відео"],
        ["The server sends the page in chunks", "Сервер надсилає сторінку частинами"],
        ["Sending all data over WebSocket", "Надсилання всіх даних через WebSocket"],
      ],
      "c",
      [
          "The server sends the page in chunks: the shell and `<Suspense>` fallbacks arrive first, and each slow part streams in when its data is ready, so one slow query doesn't block the whole page",
          "Сервер надсилає сторінку частинами: спершу оболонка й fallback-и `<Suspense>`, а кожна повільна частина надходить, щойно її дані готові, тож один повільний запит не блокує всю сторінку",
        ],
    ),
    question(
      "ppr",
      ["What is Partial Prerendering (PPR)?", "Що таке Partial Prerendering (PPR)?"],
      [
        ["A static shell with dynamic parts streamed in", "Статична оболонка з динамічними частинами в потоці"],
        ["Prerendering only the pages users visit most", "Пререндеринг лише найпопулярніших сторінок"],
        ["Hydrating only part of the page", "Гідратація лише частини сторінки"],
        ["Rendering only half of the components", "Рендеринг лише половини компонентів"],
      ],
      "a",
      [
          "One route combines a static shell, prerendered and served instantly, with dynamic parts inside `<Suspense>` that stream in at request time; in Next.js 16 it comes with Cache Components",
          "Один маршрут поєднує статичну оболонку, яку пререндерять і віддають миттєво, з динамічними частинами всередині `<Suspense>`, що надходять стримінгом під час запиту; у Next.js 16 це частина Cache Components",
        ],
    ),
    question(
      "server-fetch",
      ["Which statements about loading data in Server Components are true?", "Які твердження про завантаження даних у Server Components правильні?"],
      [
        ["Every `fetch` result is cached forever by default", "Кожен результат `fetch` за замовчуванням кешується назавжди"],
        ["The component is `async` and awaits `fetch` or an ORM call directly, without `useEffect` or loading state", "Компонент є `async` і напряму чекає `fetch` чи виклик ORM, без `useEffect` і стану завантаження"],
        ["The request runs on the server: it can use secrets, isn't subject to CORS and is usually close to the database", "Запит виконується на сервері: він може використовувати секрети, на нього не діє CORS, і зазвичай він поруч із базою даних"],
        ["Identical `fetch` GET requests in one render are deduplicated (request memoization)", "Однакові `fetch` GET-запити в межах одного рендеру дедуплікуються (request memoization)"],
      ],
      ["b", "c", "d"],
    ),
  ],
};

/** Questions 56–61 of the 2027 list: Next.js caching and optimization. */
export const top2027NextCachingQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-next-caching-quiz",
  title: { en: "Next.js: caching and optimization", uk: "Next.js: кешування та оптимізація" },
  questions: [
    question(
      "next-caches",
      ["Match the Next.js caches (the classic App Router model) to what they store. Which statements are true?", "Зіставте кеші Next.js (класична модель App Router) з тим, що вони зберігають. Які твердження правильні?"],
      [
        ["Request Memoization: identical `fetch` calls within one server render", "Request Memoization: однакові виклики `fetch` у межах одного рендеру на сервері"],
        ["Data Cache: `fetch` results on the server, kept across requests and deployments until revalidated", "Data Cache: результати `fetch` на сервері, які зберігаються між запитами й деплоями до ревалідації"],
        ["Full Route Cache: the HTML and RSC payload of static routes; Router Cache: RSC payloads of visited and prefetched routes in the browser", "Full Route Cache: HTML і RSC payload статичних маршрутів; Router Cache: RSC payload відвіданих і попередньо завантажених маршрутів у браузері"],
        ["Router Cache: a copy of the database in `localStorage`", "Router Cache: копія бази даних у `localStorage`"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "use-cache",
      ["Which statements about `'use cache'` are true?", "Які твердження про `'use cache'` правильні?"],
      [
        ["It caches data in the user's browser only", "Він кешує дані лише в браузері користувача"],
        ["It caches the return value of an async function, component or page, and needs Cache Components (`cacheComponents: true`)", "Він кешує результат асинхронної функції, компонента чи сторінки й потребує Cache Components (`cacheComponents: true`)"],
        ["Arguments and captured values become part of the cache key", "Аргументи й захоплені значення стають частиною ключа кешу"],
        ["`cacheLife('hours')` sets how long the entry lives, and `cacheTag('posts')` lets you invalidate it later", "`cacheLife('hours')` задає, скільки житиме запис, а `cacheTag('posts')` дає змогу потім його інвалідувати"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "revalidate-path-tag",
      ["How do `revalidatePath()` and `revalidateTag()` differ?", "Чим відрізняються `revalidatePath()` і `revalidateTag()`?"],
      [
        ["`revalidatePath` deletes the page file", "`revalidatePath` видаляє файл сторінки"],
        ["They are aliases", "Це синоніми"],
        ["One works by route, the other by tag", "Перший працює за маршрутом, другий — за тегом"],
        ["`revalidateTag` works only in the browser", "`revalidateTag` працює лише в браузері"],
      ],
      "c",
      [
          "`revalidatePath('/blog')` invalidates the cached data of one route; `revalidateTag('posts', 'max')` invalidates every entry tagged `posts` on every route that uses it, serving stale content while fresh data loads; `updateTag` in a Server Action expires it immediately",
          "`revalidatePath('/blog')` інвалідує кешовані дані одного маршруту; `revalidateTag('posts', 'max')` інвалідує всі записи з тегом `posts` на всіх маршрутах, що їх використовують, віддаючи застарілий вміст, поки вантажаться свіжі дані; `updateTag` у Server Action робить запис простроченим негайно",
        ],
    ),
    question(
      "prefetching",
      ["How does prefetching work in Next.js?", "Як працює попереднє завантаження (prefetching) у Next.js?"],
      [
        ["Prefetching works only with `<a>` tags", "Prefetching працює лише з тегами `<a>`"],
        ["It happens only after the user clicks", "Воно відбувається лише після кліку користувача"],
        ["Next.js downloads the whole site on the first visit", "Next.js завантажує весь сайт під час першого візиту"],
        ["`<Link>` loads a route when it becomes visible", "`<Link>` завантажує маршрут, коли стає видимим"],
      ],
      "d",
      [
          "In production, `<Link>` loads a route in the background when the link enters the viewport (or on hover, depending on settings), so the click feels instant; `router.prefetch()` does it from code",
          "У продакшені `<Link>` вантажить маршрут у фоні, коли посилання з'являється у viewport (або під час наведення, залежно від налаштувань), тож клік здається миттєвим; `router.prefetch()` робить це з коду",
        ],
    ),
    question(
      "next-image",
      ["What does `next/image` do for you?", "Що робить для вас `next/image`?"],
      [
        ["It resizes images and serves modern formats such as WebP or AVIF with `srcset` for each screen", "Змінює розмір зображень і віддає сучасні формати, як-от WebP чи AVIF, із `srcset` для кожного екрана"],
        ["It lazy-loads images by default; for the main LCP image you turn on `preload`", "Ліниво завантажує зображення за замовчуванням; для головного LCP-зображення вмикають `preload`"],
        ["It requires `width` and `height` (or `fill`), which reserves space and prevents layout shifts", "Вимагає `width` і `height` (або `fill`), що резервує місце й запобігає зсувам макета"],
        ["It loads remote images from any domain without configuration", "Завантажує віддалені зображення з будь-якого домену без налаштувань"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "next-font-script",
      ["Which statements about `next/font` and `next/script` are true?", "Які твердження про `next/font` і `next/script` правильні?"],
      [
        ["`next/script` controls when third-party scripts load with `strategy`: `beforeInteractive`, `afterInteractive` or `lazyOnload`", "`next/script` керує тим, коли вантажаться сторонні скрипти, через `strategy`: `beforeInteractive`, `afterInteractive` чи `lazyOnload`"],
        ["`next/script` makes any script safe to run", "`next/script` робить будь-який скрипт безпечним для запуску"],
        ["`next/font` downloads fonts at build time and serves them from your domain, so the browser makes no request to Google", "`next/font` завантажує шрифти під час збирання й віддає їх із вашого домену, тож браузер не звертається до Google"],
        ["`next/font` adjusts the fallback font's metrics to reduce layout shift while the font loads", "`next/font` підлаштовує метрики запасного шрифту, щоб зменшити зсув макета, поки шрифт вантажиться"],
      ],
      ["a", "c", "d"],
    ),
  ],
};

/** Questions 62–69 of the 2027 list: Next.js Server Actions and data. */
export const top2027NextActionsQuiz: SlideDef = {
  kind: "quiz",
  slug: "top-2027-next-actions-quiz",
  title: { en: "Next.js: Server Actions and data", uk: "Next.js: Server Actions і робота з даними" },
  questions: [
    question(
      "server-functions-actions",
      ["How are Server Functions and Server Actions related?", "Як пов'язані Server Functions і Server Actions?"],
      [
        ["They are unrelated features", "Це не пов'язані між собою можливості"],
        ["A Server Action is a Server Function used for a mutation", "Server Action — це Server Function для мутації"],
        ["Server Actions run in the browser, Server Functions on the server", "Server Actions виконуються в браузері, а Server Functions — на сервері"],
        ["Server Functions can only read data, never change it", "Server Functions можуть лише читати дані, але не змінювати їх"],
      ],
      "b",
      [
          "A Server Function is any async function marked `'use server'` that the client can call; a Server Action is a Server Function used for a mutation, such as a form `action`, typically followed by revalidation or a redirect",
          "Server Function — будь-яка асинхронна функція з `'use server'`, яку може викликати клієнт; Server Action — це Server Function, що використовується для мутації, як-от `action` форми, після якої зазвичай ідуть ревалідація чи перенаправлення",
        ],
    ),
    question(
      "actions-vs-route-handlers",
      ["When is a Route Handler a better fit than a Server Action?", "Коли Route Handler пасує краще, ніж Server Action?"],
      [
        ["For a `GET` endpoint that returns a file or JSON", "Для `GET`-ендпоінта, що повертає файл чи JSON"],
        ["For a form in your own app that saves a comment and refreshes the page data", "Для форми у власному застосунку, що зберігає коментар і оновлює дані сторінки"],
        ["For a public HTTP API used by a mobile app or another service", "Для публічного HTTP API, яким користуються мобільний застосунок чи інший сервіс"],
        ["For webhooks from a payment provider", "Для вебхуків від платіжного провайдера"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "pass-data-to-action",
      ["Which are valid ways to pass data from a Client Component to a Server Action?", "Які способи передати дані з Client Component у Server Action коректні?"],
      [
        ["`<form action={createPost}>`: the action receives the fields as `FormData`", "`<form action={createPost}>`: дія отримує поля як `FormData`"],
        ["Extra arguments with `bind`: `updateUser.bind(null, userId)`", "Додаткові аргументи через `bind`: `updateUser.bind(null, userId)`"],
        ["Calling it from an event handler, such as `await like(postId)` inside `startTransition`, with serializable arguments", "Виклик з обробника подій, як-от `await like(postId)` усередині `startTransition`, із серіалізовними аргументами"],
        ["Passing a DOM element or a class instance with methods as an argument", "Передача DOM-елемента чи екземпляра класу з методами як аргументу"],
      ],
      ["a", "b", "c"],
    ),
    question(
      "action-errors-validation",
      ["What is a good way to handle validation and errors in a Server Action?", "Який хороший спосіб обробляти валідацію й помилки в Server Action?"],
      [
        ["Show raw database error messages to the user", "Показувати користувачу сирі повідомлення про помилки бази даних"],
        ["Trust the client: the form already has `required` attributes", "Довіряти клієнту: форма вже має атрибути `required`"],
        ["Validate the input on the server with a schema", "Перевіряти вхідні дані на сервері схемою"],
        ["Wrap the whole action in `try/catch` and return `null` on any error", "Обгорнути всю дію в `try/catch` і повертати `null` за будь-якої помилки"],
      ],
      "c",
      [
          "Validate the input on the server with a schema (for example Zod), return expected errors as a value and show them with `useActionState`, and let unexpected errors throw to the nearest error boundary",
          "Перевіряти вхідні дані на сервері схемою (наприклад, Zod), повертати очікувані помилки як значення й показувати їх через `useActionState`, а неочікувані помилки кидати до найближчої межі помилок",
        ],
    ),
    question(
      "secure-actions",
      ["Which statements about securing Server Actions are true?", "Які твердження про захист Server Actions правильні?"],
      [
        ["Validate every argument, because the client controls it", "Перевіряти кожен аргумент, бо його контролює клієнт"],
        ["Hiding the button from users without permission is enough", "Досить сховати кнопку від користувачів без прав"],
        ["Every Server Action is a public endpoint that anyone can call with a direct POST request", "Кожна Server Action — публічний ендпоінт, який будь-хто може викликати прямим POST-запитом"],
        ["Check authentication and authorization inside every action, not only on the page that shows the form", "Перевіряти автентифікацію й авторизацію всередині кожної дії, а не лише на сторінці, що показує форму"],
      ],
      ["a", "c", "d"],
    ),
    question(
      "next-auth",
      ["Which approach to authentication and authorization in Next.js is sound?", "Який підхід до автентифікації та авторизації в Next.js правильний?"],
      [
        ["Keep the session in an `HttpOnly`, `Secure` cookie", "Тримати сесію в cookie з `HttpOnly` і `Secure`"],
        ["Check permissions only in the layout, because layouts wrap every page", "Перевіряти права лише в layout, бо layout-и обгортають кожну сторінку"],
        ["Hide protected links on the client and skip server checks", "Ховати захищені посилання на клієнті й пропускати перевірки на сервері"],
        ["Store the session in `localStorage` and check it in Proxy only", "Зберігати сесію в `localStorage` і перевіряти її лише в Proxy"],
      ],
      "a",
      [
          "Keep the session in an `HttpOnly`, `Secure` cookie (with a library such as Auth.js or Better Auth), use Proxy only for optimistic redirects, and verify the session and permissions in a data access layer used by Server Components, Server Actions and Route Handlers",
          "Тримати сесію в cookie з `HttpOnly` і `Secure` (за допомогою бібліотеки на кшталт Auth.js чи Better Auth), використовувати Proxy лише для оптимістичних перенаправлень, а сесію й права перевіряти в шарі доступу до даних, яким користуються Server Components, Server Actions і Route Handlers",
        ],
    ),
    question(
      "cookies-headers",
      ["Which statements about `cookies()` and `headers()` from `next/headers` are true?", "Які твердження про `cookies()` і `headers()` з `next/headers` правильні?"],
      [
        ["They work in Client Components too", "Вони працюють і в Client Components"],
        ["In current Next.js they are async: `const store = await cookies()`", "У сучасному Next.js вони асинхронні: `const store = await cookies()`"],
        ["Reading them makes the code depend on the request, so that part renders at request time", "Їх читання робить код залежним від запиту, тож ця частина рендериться під час запиту"],
        ["Cookies can be set or deleted in Server Actions and Route Handlers, but not while a Server Component renders", "Встановлювати й видаляти cookies можна в Server Actions і Route Handlers, але не під час рендеру Server Component"],
      ],
      ["b", "c", "d"],
    ),
    question(
      "next-database",
      ["Which practices fit working with a database in Next.js?", "Які практики пасують для роботи з базою даних у Next.js?"],
      [
        ["Reuse one client and use connection pooling, which matters most on serverless platforms", "Перевикористовувати один клієнт і пул з'єднань, що найважливіше на serverless-платформах"],
        ["Expose the connection string as `NEXT_PUBLIC_DATABASE_URL`", "Відкрити рядок підключення як `NEXT_PUBLIC_DATABASE_URL`"],
        ["Query it from Server Components and Server Functions through an ORM such as Prisma or Drizzle, never from Client Components", "Звертатися до неї із Server Components і Server Functions через ORM, як-от Prisma чи Drizzle, але ніколи з Client Components"],
        ["Put data access in modules marked with `import 'server-only'`, so they can't end up in the client bundle", "Тримати доступ до даних у модулях із `import 'server-only'`, щоб вони не потрапили в клієнтський бандл"],
      ],
      ["a", "c", "d"],
    ),
  ],
};
