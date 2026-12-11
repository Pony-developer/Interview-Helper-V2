Here's a React component. Write the HTML the browser will get for the list `[{id: 1, name: "Nova"}, {id: 2, name: "Luna"}]`, `count = 2`, and `isAdmin = false`.

```jsx
<>
  <h2 className="title">Tents: {count}</h2>
  <ul>
    {tents.map((t) => (
      <li key={t.id}>
        <label htmlFor={`t${t.id}`}>{t.name}</label>
        <input id={`t${t.id}`} type="checkbox" defaultChecked />
      </li>
    ))}
  </ul>
  {isAdmin && <button>Delete</button>}
</>
```
