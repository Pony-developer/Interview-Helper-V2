A list of the top frontend interview questions for 2027. Only the questions the earlier modules don't cover are here, and repeats are merged: semantics, the box model, closures, the event loop, promises, most TypeScript and React basics, Core Web Vitals, CORS, REST, Git basics and testing basics are already in the Junior, Middle, Senior, JavaScript, TypeScript, React and other modules. What's left is mostly your experience, Next.js with the App Router, HTTP details, architecture, tooling and coding tasks. The Next.js answers are for Next.js 16. Try to answer each one out loud, then check yourself in the quizzes after this slide: each question here has one matching quiz question.

## Experience and teamwork

1. Tell us about your frontend experience: the companies and projects, the tasks you solved and the stack you worked with.
2. How was work organized in your team: how many people, and who was responsible for what?
3. How does a task get from the backlog to production in your team?
4. How did code review work in your team, and which comments did you get most often?
5. Tell us about the hardest technical problem you solved, and about a technical decision you are proud of.
6. Have you worked with legacy code? How did you approach changing it?
7. Have you made architectural decisions? How did you make and record them?
8. How do you get up to speed in an unfamiliar codebase?

## CSS

9. How does the cascade decide which declaration wins, and what do cascade layers (`@layer`) change?
10. What is a stacking context, and what creates one?
11. What do `flex-grow`, `flex-shrink` and `flex-basis` do?
12. What does the `:has()` pseudo-class do?
13. What are container queries, and how do they differ from media queries?

## JavaScript

14. What is an execution context, and what is the call stack?
15. What is currying?
16. What is a pure function, and why does immutability matter?
17. What happens if you call `bind` several times in a row with different contexts?
18. What is the difference between `__proto__` and `prototype`, and what is at the end of the prototype chain?
19. How do you remove duplicates from an array, including from an array of objects by one field?
20. Which methods does a promise instance have, and how does `finally()` behave?
21. Could you write your own Promise? What does a minimal implementation need?
22. What is the difference between `event.target` and `event.currentTarget`?
23. How does `requestAnimationFrame` differ from `setTimeout` and `setInterval`?
24. What is the difference between static and dynamic imports?
25. What is tree shaking, how does it work, and what prevents it?
26. What is garbage collection, and how does the garbage collector work in JavaScript?
27. What are `WeakRef` and `FinalizationRegistry`?

## TypeScript

28. What is the difference between `Exclude` and `Extract`?
29. How does an `enum` differ from a union of string literals? Which would you choose?
30. How do you type an async function?
31. How do you type an object with dynamic keys?
32. How do you type object keys so that they must start with an underscore?

## React

33. How does `Suspense` work?
34. What are portals? How would you build a modal window with one?
35. How does `useRef` differ from `useState`?
36. What does the React Compiler do?
37. How do you build a search box with debounce in React?
38. How do you avoid extra requests, and stale data on screen, when the user switches tabs quickly?

## Next.js: basics and routing

39. What is Next.js, what problems does it solve, and what does it give you over a plain React app?
40. What is the difference between the Pages Router and the App Router?
41. How does file-based routing work? What are dynamic, catch-all and optional catch-all routes?
42. What are route groups for?
43. What are layouts and templates, and how do they differ?
44. How do loading UI and error handling work in the App Router?
45. What are `notFound()` and `redirect()` for?
46. What are Route Handlers?
47. What is Proxy (Middleware before Next.js 16), and what is it used for?

## Next.js: rendering and Server Components

48. What are Server Components and Client Components, and how do they differ? What does the `'use client'` directive do?
49. What does the `'use server'` directive do?
50. Can you use React hooks inside Server Components?
51. Can you pass functions from Server Components to Client Components?
52. How do Server Components and Client Components work together?
53. What is streaming, and what is `Suspense` used for in Next.js?
54. What is Partial Prerendering?
55. How do you load data in Server Components? How does `fetch` there differ from `fetch` on the client?

## Next.js: caching and optimization

56. Which caches does Next.js have (Request Memoization, Data Cache, Full Route Cache, Router Cache)? How does caching data differ from caching routes?
57. What does the `'use cache'` directive do?
58. How does cache invalidation work, and how do `revalidatePath()` and `revalidateTag()` differ?
59. How does route prefetching work?
60. How do you optimize images in Next.js, and what does the `next/image` component do?
61. What are `next/font` and `next/script` for?

## Next.js: Server Actions and data

62. What are Server Functions and Server Actions, and what are they used for?
63. How do Server Actions differ from Route Handlers?
64. How do you pass data from Client Components to Server Actions?
65. How do you handle errors and validate data in Server Actions?
66. How do you protect Server Actions from unauthorized calls?
67. How do you organize authentication and authorization in Next.js?
68. How do you work with cookies and headers on the server?
69. How do you work with a database in Next.js?

## The browser and HTTP

70. What happens after you type a URL in the address bar and press Enter?
71. What does an HTTP request consist of, and what does an HTTP response consist of?
72. What is the difference between the statuses 401 and 403?
73. What are HTTP headers? Which ones do you use most?
74. What is DNS, and how is a domain name resolved?
75. What is a CDN?
76. What is the difference between `Cache-Control`, `ETag` and `Last-Modified`?

## Performance and architecture

77. How do you reduce the size of a JavaScript bundle?
78. What is dependency injection?
79. What is separation of concerns?
80. What is Feature-Sliced Design (FSD), and what are its pros and cons?
81. How do you organize work with the API in a large app?
82. How do you avoid circular dependencies between modules?

## Git, CI/CD and testing

83. What is `git cherry-pick`?
84. What is the difference between `git fetch` and `git pull`?
85. What is the difference between continuous integration, continuous delivery and continuous deployment?
86. What happens after you open a pull request?
87. What are Jest and Vitest, and how do they differ?
88. What are Playwright and Cypress, and how do they differ?
89. What is the difference between a mock and a stub?
90. What is snapshot testing?
91. What is code coverage?
92. What is BDD, and how does it differ from TDD?

## Coding tasks

93. Implement your own `debounce()` and `throttle()`.
94. Implement your own `Promise.all()`.
95. Implement deep cloning of an object.
96. Write a function that limits how many promises run at the same time.
97. Implement your own version of the `map()` array method.
98. Implement a function `once()` whose wrapped function can run only once.
99. How do you check whether an object is empty?
100. How do you find the intersection of two arrays?

## Design tasks

101. How would you design the architecture of an online store on React?
102. How would you design a notification system?
103. How would you build search with filtering, sorting and pagination?
