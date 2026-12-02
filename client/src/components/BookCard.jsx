import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const { id, title, author, publishedYear, availableCopies, genre } = book;

  return (
    <li className="book-card">
      <Link to={`/books/${id}`} className="book-card__link">
        <div className="book-card__cover" aria-hidden="true">
          {title.charAt(0).toUpperCase()}
        </div>
        <div className="book-card__body">
          <h2 className="book-card__title">{title}</h2>
          <p className="book-card__author">{author}</p>
          <p className="book-card__meta">
            {genre?.name} · {publishedYear}
          </p>
          <span
            className={`book-card__badge ${availableCopies > 0 ? 'badge--available' : 'badge--unavailable'}`}
          >
            {availableCopies > 0 ? `${availableCopies} available` : 'Unavailable'}
          </span>
        </div>
      </Link>
    </li>
  );
}
