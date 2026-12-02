import { useState, useEffect, useRef } from 'react';

const DEBOUNCE_MS = 350;

export default function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    // Clear previous timer on every keystroke
    clearTimeout(timerRef.current);
    // Schedule the callback after DEBOUNCE_MS
    timerRef.current = setTimeout(() => {
      onSearch(value.trim());
    }, DEBOUNCE_MS);

    // Cleanup: cancel the pending timer when the effect re-runs or unmounts
    return () => clearTimeout(timerRef.current);
  }, [value, onSearch]);

  return (
    <input
      type="search"
      className="search-bar"
      placeholder="Search by title or author…"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      aria-label="Search books"
    />
  );
}
