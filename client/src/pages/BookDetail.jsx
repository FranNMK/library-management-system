import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const { list, addBook, removeBook } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`${API_URL}/books/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error(r.status === 404 ? 'Book not found.' : `Server error: ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setBook(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="page">
        <div className="detail-skeleton" aria-label="Loading…">
          <div className="skeleton-block skeleton-cover" />
          <div className="skeleton-lines">
            <div className="skeleton-block" style={{ height: '2rem', width: '60%' }} />
            <div className="skeleton-block" style={{ height: '1rem', width: '40%', marginTop: '0.5rem' }} />
            <div className="skeleton-block" style={{ height: '1rem', width: '30%', marginTop: '0.5rem' }} />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="state-box state-error" role="alert">
          <p>⚠️ {error}</p>
          <Link to="/" className="back-link">← Back to catalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/" className="back-link">← Back to catalog</Link>

      <article className="book-detail">
        <div className="book-detail__cover" aria-hidden="true">
          {book.title.charAt(0).toUpperCase()}
        </div>

        <div className="book-detail__info">
          <h1 className="book-detail__title">{book.title}</h1>
          <p className="book-detail__author">by {book.author}</p>

          <dl className="book-detail__meta">
            <dt>Genre</dt>
            <dd>{book.genre?.name ?? '—'}</dd>

            <dt>Published</dt>
            <dd>{book.publishedYear}</dd>

            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>

            <dt>Availability</dt>
            <dd>
              <span className={`book-card__badge ${book.availableCopies > 0 ? 'badge--available' : 'badge--unavailable'}`}>
                {book.availableCopies > 0
                  ? `${book.availableCopies} cop${book.availableCopies === 1 ? 'y' : 'ies'} available`
                  : 'Currently unavailable'}
              </span>
            </dd>
          </dl>

          {book.description && (
            <p className="book-detail__description">{book.description}</p>
          )}

          <div className="book-detail__actions">
            {list.some((b) => b.id === book.id) ? (
              <button
                className="btn btn--ghost"
                onClick={() => removeBook(book.id)}
              >
                ✕ Remove from Reading List
              </button>
            ) : (
              <button
                className="btn btn--primary"
                onClick={() => addBook({ id: book.id, title: book.title, author: book.author })}
              >
                + Add to Reading List
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
