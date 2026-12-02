import { useState } from 'react';
import { useAdminFetch } from '../../hooks/useAdminFetch.js';

const STATUS_COLORS = {
  CONFIRMED: 'badge--available',
  CANCELLED: 'badge--unavailable',
};

export default function AdminBookingsPage() {
  const { data: bookings, loading, error, refetch, patch } = useAdminFetch('/bookings');
  const [cancelling, setCancelling] = useState(null);
  const [patchError, setPatchError] = useState('');

  async function handleCancel(id) {
    if (!window.confirm(`Cancel booking #${id}?`)) return;
    setCancelling(id);
    setPatchError('');
    try {
      await patch(`/bookings/${id}/cancel`, {});
      refetch();
    } catch (e) {
      setPatchError(e.message);
    } finally {
      setCancelling(null);
    }
  }

  // Format stored Time-only Date back to HH:mm
  function fmt(isoTime) {
    if (!isoTime) return '—';
    const d = new Date(isoTime);
    return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
  }

  return (
    <div className="page">
      <h1 className="page-title">Space Bookings</h1>
      <p className="page-subtitle">All confirmed and cancelled space reservations.</p>

      {patchError && (
        <div className="form-banner form-banner--error" role="alert">⚠️ {patchError}</div>
      )}

      {loading && (
        <div className="admin-skeleton">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton-block admin-skeleton__row" />
          ))}
        </div>
      )}

      {error && (
        <div className="state-box state-error" role="alert">Failed to load: {error}</div>
      )}

      {!loading && !error && bookings && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Patron</th>
                <th>Space</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 && (
                <tr><td colSpan={7} className="admin-table__empty">No bookings yet.</td></tr>
              )}
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="admin-table__id">#{b.id}</td>
                  <td>{b.user?.name}<br /><span className="muted">{b.user?.email}</span></td>
                  <td>{b.space?.name}</td>
                  <td>{new Date(b.date).toLocaleDateString()}</td>
                  <td>{fmt(b.startTime)} – {fmt(b.endTime)}</td>
                  <td>
                    <span className={`book-card__badge ${STATUS_COLORS[b.status] ?? ''}`}>
                      {b.status}
                    </span>
                  </td>
                  <td>
                    {b.status === 'CONFIRMED' && (
                      <button
                        className="btn btn--ghost admin-cancel-btn"
                        disabled={cancelling === b.id}
                        onClick={() => handleCancel(b.id)}
                      >
                        {cancelling === b.id ? '…' : 'Cancel'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
