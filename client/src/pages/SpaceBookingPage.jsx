import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const FALLBACK_SPACES = [
  { id: 1, name: 'Quiet Study Room A', capacity: 4 },
  { id: 2, name: 'Collaborative Pod B', capacity: 6 },
  { id: 3, name: 'Digital Media Lab C', capacity: 2 },
  { id: 4, name: 'Reading Alcove D', capacity: 1 },
];

export default function SpaceBookingPage() {
  const { token } = useAuth();
  const [spaces, setSpaces] = useState(FALLBACK_SPACES);
  const [myBookings, setMyBookings] = useState([]);
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const loadBookings = () => {
    if (!token) return;
    axios
      .get(`${API_URL}/bookings/my`, authHeaders)
      .then((res) => setMyBookings(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error('Failed to load bookings:', err));
  };

  useEffect(() => {
    axios
      .get(`${API_URL}/spaces`)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setSpaces(res.data);
        }
      })
      .catch(() => {});
    loadBookings();
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setError('Please fill in all fields before requesting a booking.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await axios.post(
        `${API_URL}/bookings`,
        {
          spaceId: Number(form.spaceId),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        },
        authHeaders
      );
      setSuccess(
        `Confirmed booking for ${res.data.space?.name || 'Study Space'} on ${form.date} (${form.startTime} - ${form.endTime}).`
      );
      setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
      loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reserve space. That time slot may already be booked.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Book a Study Space</h1>
        <p className="mt-1 text-sm text-slate-600">
          Reserve a study room with live conflict verification.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="spaceId"
              className="block text-sm font-medium text-slate-700"
            >
              Study Space
            </label>
            <select
              id="spaceId"
              name="spaceId"
              required
              value={form.spaceId}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">Select a study space</option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} ({space.capacity} seats)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-slate-700"
            >
              Date
            </label>
            <input
              id="date"
              type="date"
              name="date"
              required
              value={form.date}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="startTime"
                className="block text-sm font-medium text-slate-700"
              >
                Start Time
              </label>
              <input
                id="startTime"
                type="time"
                name="startTime"
                required
                value={form.startTime}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="endTime"
                className="block text-sm font-medium text-slate-700"
              >
                End Time
              </label>
              <input
                id="endTime"
                type="time"
                name="endTime"
                required
                value={form.endTime}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Checking Availability...' : 'Request Booking'}
          </button>
        </form>
      </div>

      {myBookings.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">My Space Bookings</h2>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {myBookings.map((booking) => (
              <li key={booking.id} className="flex justify-between py-2.5">
                <span>
                  <strong>{booking.space?.name}</strong> &bull; {booking.date} (
                  {booking.startTime}–{booking.endTime})
                </span>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {booking.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}