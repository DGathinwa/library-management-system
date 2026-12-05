import { useState } from 'react';

const STUDY_SPACES = [
  { id: '1', name: 'Quiet Study Room A (4 seats)' },
  { id: '2', name: 'Collaborative Pod B (6 seats)' },
  { id: '3', name: 'Digital Media Lab C (2 seats)' },
  { id: '4', name: 'Reading Alcove D (1 seat)' },
];

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setError('Please fill in all fields before requesting a booking.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const selectedSpace = STUDY_SPACES.find((s) => s.id === form.spaceId);
    setSubmittedBooking({
      ...form,
      spaceName: selectedSpace?.name || `Space #${form.spaceId}`,
    });
    setForm({ spaceId: '', date: '', startTime: '', endTime: '' });
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Book a Study Space</h1>
        <p className="mt-1 text-sm text-slate-600">
          Reserve a quiet pod or group study room for your library session.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {submittedBooking && (
          <div
            role="status"
            className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <p className="font-semibold">Booking request recorded!</p>
            <p className="mt-1">
              {submittedBooking.spaceName} on {submittedBooking.date} from{' '}
              {submittedBooking.startTime} to {submittedBooking.endTime}.
            </p>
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
              {STUDY_SPACES.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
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
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Request Booking
          </button>
        </form>
      </div>
    </div>
  );
}