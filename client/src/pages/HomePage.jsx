import { useState, useEffect } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL;

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/genres`)
      .then((r) => r.json())
      .then(setGenres)
      .catch(() => {});
  }, []);

  return (
    <div className="page">
      <header className="site-header">
        <h1>Library Catalog</h1>
      </header>

      <div className="controls">
        <SearchBar onSearch={setSearch} />

        <select
          className="genre-select"
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          aria-label="Filter by genre"
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        <select
          className="sort-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort by"
        >
          <option value="title">Sort: Title</option>
          <option value="author">Sort: Author</option>
        </select>
      </div>

      <BookGrid search={search} genreId={genreId} sortBy={sortBy} />
    </div>
  );
}
