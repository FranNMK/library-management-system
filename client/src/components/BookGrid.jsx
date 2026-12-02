import { useState, useEffect } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookGrid({ search, genreId, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (genreId) params.set('genreId', genreId);
    params.set('limit', '100');

    fetch(`${API_URL}/books?${params}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Server error: ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setBooks(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [search, genreId]);

  // Client-side sort (stretch goal)
  const sorted = [...books].sort((a, b) => {
    const field = sortBy === 'author' ? 'author' : 'title';
    return a[field].localeCompare(b[field]);
  });

  if (loading) {
    return (
      <div className="skeleton-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton-card" aria-hidden="true" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <p>⚠️ Failed to load books: {error}</p>
        <p>Make sure the API is running at <code>{API_URL}</code>.</p>
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="state-box state-empty">
        <p>No books found. Try a different search or genre.</p>
      </div>
    );
  }

  return (
    <ul className="book-grid" role="list">
      {sorted.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </ul>
  );
}
