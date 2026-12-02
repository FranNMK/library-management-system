import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import ReadingListPage from './pages/ReadingListPage.jsx';
import AdminBorrowRequestsPage from './pages/admin/AdminBorrowRequestsPage.jsx';
import AdminBookingsPage from './pages/admin/AdminBookingsPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <Navbar />
        <Routes>
          <Route path="/"             element={<HomePage />} />
          <Route path="/books/:id"    element={<BookDetail />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/register"     element={<RegisterPage />} />
          <Route path="/reading-list" element={<ReadingListPage />} />
          <Route
            path="/book-spaces"
            element={
              <ProtectedRoute>
                <SpaceBookingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/borrow-requests"
            element={
              <ProtectedRoute requiredRole="LIBRARIAN">
                <AdminBorrowRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute requiredRole="LIBRARIAN">
                <AdminBookingsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </ReadingListProvider>
    </AuthProvider>
  );
}
