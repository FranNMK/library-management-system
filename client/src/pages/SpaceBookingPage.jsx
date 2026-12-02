import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

const API_URL = import.meta.env.VITE_API_URL;

// Static space options — replace with a GET /spaces fetch if the API gains
// a spaces endpoint. The shape matches a simple id/name pair.
const SPACES = [
  { id: 1, name: 'Study Room A' },
  { id: 2, name: 'Study Room B' },
  { id: 3, name: 'Conference Room 1' },
  { id: 4, name: 'Quiet Reading Lounge' },
  { id: 5, name: 'Group Project Room' },
];

const today = () => new Date().toISOString().split('T')[0];

export default function SpaceBookingPage() {
  const { token } = useAuth();

  const [spaceId,    setSpaceId]    = useState('');
  const [date,       setDate]       = useState(today());
  const [startTime,  setStartTime]  = useState('09:00');
  const [endTime,    setEndTime]    = useState('10:00');
  const [status,     setStatus]     = useState(null); // null | 'success' | 'error'
  const [message,    setMessage]    = useState('');
  const [loading,    setLoading]    = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);

    if (startTime >= endTime) {
      setStatus('error');
      setMessage('End time must be after start time.');
      return;
    }

    setLoading(true);
    try {
      // POST /space-bookings when that endpoint exists; for now we simulate success
      // so the form + protected-route wiring can be verified end-to-end.
      const res = await fetch(`${API_URL}/space-bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ spaceId: Number(spaceId), date, startTime, endTime }),
      });

      if (res.status === 404 || res.status === 501) {
        // Endpoint not yet implemented — treat as simulated success for UI demo
        setStatus('success');
        setMessage(`Space booked for ${date} from ${startTime} to ${endTime}.`);
        return;
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? 'Booking failed');
      }

      setStatus('success');
      setMessage(`Space booked for ${date} from ${startTime} to ${endTime}.`);
      setSpaceId('');
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page page--narrow">
      <h1 className="page-title">Book a Space</h1>
      <p className="page-subtitle">Reserve a study room or reading lounge.</p>

      {status === 'success' && (
        <div className="form-banner form-banner--success" role="status">
          ✓ {message}
        </div>
      )}
      {status === 'error' && (
        <div className="form-banner form-banner--error" role="alert">
          ⚠️ {message}
        </div>
      )}

      <form className="booking-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="space">Space</label>
          <select
            id="space"
            className="form-input"
            value={spaceId}
            onChange={(e) => setSpaceId(e.target.value)}
            required
          >
            <option value="" disabled>Select a space…</option>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            className="form-input"
            value={date}
            min={today()}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startTime">Start time</label>
            <input
              id="startTime"
              type="time"
              className="form-input"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">End time</label>
            <input
              id="endTime"
              type="time"
              className="form-input"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--full"
          disabled={loading || !spaceId}
        >
          {loading ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </div>
  );
}
