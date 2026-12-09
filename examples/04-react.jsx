// 04 · React: the "R" in PERN
// React builds the UI out of components. Paste this into client/src/App.jsx
// (or any React sandbox like react.new) to try it.

import { useState, useEffect } from 'react';

// A component is a function that returns JSX (HTML-like syntax)
function Greeting({ name }) {          // { name } is a "prop" passed in
  return <h2>Hi, {name}!</h2>;
}

export default function App() {
  // useState: data that, when changed, re-renders the component
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const [text, setText] = useState('');

  // useEffect: run code after render, e.g. fetch from your Express API
  useEffect(() => {
    document.title = `Clicked ${count} times`;
  }, [count]); // re-run only when count changes

  function addItem(e) {
    e.preventDefault();               // stop the page from reloading
    if (!text.trim()) return;
    setItems([...items, text]);       // never mutate state, make a new array
    setText('');
  }

  return (
    <div>
      <Greeting name="Techtonica" />

      <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>

      <form onSubmit={addItem}>
        {/* Controlled input: React state is the source of truth */}
        <input value={text} onChange={(e) => setText(e.target.value)} />
        <button>Add</button>
      </form>

      {/* Render a list: every item needs a unique key */}
      <ul>
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}
