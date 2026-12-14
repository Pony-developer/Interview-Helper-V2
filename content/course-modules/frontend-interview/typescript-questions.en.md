Questions about TypeScript beyond the Junior list: the type system, the features interviewers use to tell a Middle developer from a Junior, and TypeScript in real projects. Questions the earlier modules already ask (TypeScript vs JavaScript, `any` and `unknown`, enums, decorators, `type` vs `interface`, `private` vs `#`, type predicates, typing Redux and Zustand) aren't repeated. Try to answer each one out loud, then check yourself in the quizzes after this slide: each question here has one matching quiz question.

## The type system

1. What is structural typing? When does TypeScript complain about extra properties?
2. What do `void` and `never` mean, and where is `never` useful?
3. What are union and intersection types?
4. What are literal types, and what does `as const` do?
5. How does type inference work? Where should you write types explicitly?
6. What does `strictNullChecks` change?
7. How does `as` differ from `satisfies`?
8. What is the non-null assertion `!`, and why is it risky?
9. How does an optional property differ from a property of type `T | undefined`?
10. What are tuples and readonly arrays?

## In depth

11. How does narrowing work? Which checks narrow a union?
12. What is a discriminated union, and why model state with one?
13. How do `keyof`, indexed access types and generic constraints work together?
14. Which utility types do you use most, and for what?
15. How do you get the types of a function's parameters and result when a library doesn't export them?
16. What is a mapped type? How would you write `Partial<T>`?
17. What are conditional types, and what does `infer` do?
18. What are template literal types?
19. When are function overloads better than a union parameter?
20. Why can `arr[0]` be `undefined` while its type says otherwise? What does `noUncheckedIndexedAccess` do?
21. What is declaration merging, and how do you augment `Window` or a library's types?
22. What is the type of a caught error, and how do you work with it?

## In practice

23. How do you type React component props and `children`?
24. How do you type `useState` and `useRef`?
25. How do you type event handlers in React?
26. How do you make sure data from an API really has the type you expect?
27. How do you stop two ids that are both strings from being mixed up?
28. Where do types for third-party packages come from?
29. Which tsconfig options would you turn on in a new project?
30. Why can a type error reach production in a project built with Vite or esbuild?
31. Is `Dog[]` assignable to `Animal[]`? What is variance?
32. Why does `Object.keys` return `string[]`?
33. How do you keep type checking fast in a large codebase?
34. How is TypeScript used on the client side of Dynamics 365?
