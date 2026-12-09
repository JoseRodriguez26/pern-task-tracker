import { useEffect } from 'react';

// A small pop-up message that hides itself after 2.5 seconds.
export default function Toast({ text, tone, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 2500);
    return () => clearTimeout(timer); // cleanup if the toast is replaced early
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // run once per toast (App gives each toast a new key)

  return <div className={`toast ${tone}`} role="status">{text}</div>;
}
