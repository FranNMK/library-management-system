import { useState } from 'react';
import { useAdminFetch } from '../../hooks/useAdminFetch.js';

const STATUS_OPTIONS = ['PENDING', 'APPROVED', 'REJECTED', 'RETURNED'];

const STATUS_COLORS = {
  PENDING:  'badge--pending',
  APPROVED: 'badge--available',
  REJECTED: 'badge--unavailable',
  RETURNED: 'badge--returned',
};

export default function AdminBorrowRequestsPage() {
  const { data: requests, loading, error, refetch, patch } = useAdminFetch('/borrow-requests');
  const [updating, setUpdating] = useState(null);
  const [patchError, setPatchError] = useState('');

  async function handleStatusChange(id, currentStatus, newStatus) {
    if (newStatus === currentStatus) return;

    let dueDate;
    let returnDate;

    if (newStatus === 'APPROVED') {
      dueDate = window.prompt('Enter due date (YYYY-MM-DD):');
      if (!dueDate) return;
    }
    if (newStatus === 'RETURNED') {
      returnDate = window.prompt('Return date (YYYY-MM-DD, leave blank for today):') || undefined;
    }

    setUpdating(id);
    setPatchError('');
    try {
      await patch(`/borrow-requests/${id}`, { status: newStatus, dueDate, returnDate });
      refetch();
    } catch (e) {
      setPatchError(e.message);
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="page">
      <h1 className="page-title">Borrow Requests</h1>
      <p className="page-subtitle">Review and manage all patron borrow requests.</p>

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

      {!loading && !error && requests && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Patron</th>
                <th>Book</th>
                <th>Requested</th>
                <th>Due</th>
                <th>Returned</th>
                <th>Fine</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr><td colSpan={9} className="admin-table__empty">No requests yet.</td></tr>
              )}
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="admin-table__id">#{r.id}</td>
                  <td>{r.user?.name}<br /><span className="muted">{r.user?.email}</span></td>
                  <td>{r.book?.title}<br /><span className="muted">{r.book?.author}</span></td>
                  <td className="muted">{new Date(r.createdAt).toLocaleDateString()}</td>
                  <td>{r.dueDate ? new Date(r.dueDate).toLocaleDateString() : '—'}</td>
                  <td>{r.returnDate ? new Date(r.returnDate).toLocaleDateString() : '—'}</td>
                  <td>{r.fineAmount > 0 ? `$${r.fineAmount.toFixed(2)}` : '—'}</td>
                  <td>
                    <span className={`book-card__badge ${STATUS_COLORS[r.status] ?? ''}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <select
                      className="admin-status-select"
                      value={r.status}
                      disabled={updating === r.id || r.status === 'RETURNED' || r.status === 'REJECTED'}
                      onChange={(e) => handleStatusChange(r.id, r.status, e.target.value)}
                      aria-label={`Update status for request #${r.id}`}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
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
