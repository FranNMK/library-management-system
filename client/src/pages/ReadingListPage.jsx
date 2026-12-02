import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { list, removeBook, clearList } = useReadingList();

  if (list.length === 0) {
    return (
      <div className="page page--narrow">
        <h1 className="page-title">Reading List</h1>
        <div className="state-box state-empty">
          Your reading list is empty.{' '}
          <Link to="/" className="auth-card__link">Browse the catalog</Link> to add books.
        </div>
      </div>
    );
  }

  return (
    <div className="page page--narrow">
      <div className="reading-list-header">
        <h1 className="page-title">Reading List <span className="rl-count">({list.length})</span></h1>
        <button className="btn btn--ghost" onClick={clearList}>Clear all</button>
      </div>

      <ul className="rl-list">
        {list.map((book) => (
          <li key={book.id} className="rl-item">
            <div className="rl-item__cover" aria-hidden="true">
              {book.title.charAt(0).toUpperCase()}
            </div>
            <div className="rl-item__info">
              <Link to={`/books/${book.id}`} className="rl-item__title">{book.title}</Link>
              <p className="rl-item__author">{book.author}</p>
            </div>
            <button
              className="rl-item__remove"
              onClick={() => removeBook(book.id)}
              aria-label={`Remove ${book.title}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
