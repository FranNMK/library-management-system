import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { list } = useReadingList();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        📚 Library
      </Link>

      <div className="navbar__links">
        <Link to="/" className="navbar__link">Catalog</Link>

        {user && (
          <Link to="/book-spaces" className="navbar__link">Book a Space</Link>
        )}

        {user?.role === 'LIBRARIAN' && (
          <>
            <Link to="/admin/borrow-requests" className="navbar__link navbar__link--admin">Borrow Requests</Link>
            <Link to="/admin/bookings" className="navbar__link navbar__link--admin">Bookings</Link>
          </>
        )}

        <Link to="/reading-list" className="navbar__link navbar__link--list">
          Reading List
          {list.length > 0 && (
            <span className="navbar__badge">{list.length}</span>
          )}
        </Link>

        {user ? (
          <>
            <span className="navbar__user">Hi, {user.email.split('@')[0]}</span>
            <button className="navbar__btn" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar__link">Log in</Link>
            <Link to="/register" className="navbar__btn navbar__btn--primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
