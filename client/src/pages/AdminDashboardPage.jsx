import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function AdminDashboardPage() {
  const { token, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const fetchAdminData = async () => {
    setError('');
    try {
      const [reqRes, bookRes] = await Promise.all([
        axios.get(`${API_URL}/admin/borrow-requests`, authHeaders),
        axios.get(`${API_URL}/admin/bookings`, authHeaders),
      ]);
      setRequests(reqRes.data);
      setBookings(bookRes.data);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? 'Librarian privileges are required to view this dashboard.'
          : 'Failed to load admin records.'
      );
    }
  };

  useEffect(() => {
    if (token) fetchAdminData();
  }, [token]);

  const handleStatusChange = async (id, status) => {
    try {
      await axios.patch(
        `${API_URL}/admin/borrow-requests/${id}`,
        { status },
        authHeaders
      );
      fetchAdminData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to update borrow request status.'
      );
    }
  };

  if (user && user.role !== 'LIBRARIAN') {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-rose-800">
        <h1 className="text-lg font-bold">Access Denied</h1>
        <p className="mt-1 text-sm">
          Only accounts with the LIBRARIAN role can access the Admin Dashboard.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Librarian Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Approve borrow requests, record book returns with automatic fine calculation, and inspect space bookings.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Borrow Requests</h2>
        {requests.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No borrow requests found.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Book</th>
                  <th className="py-2 pr-4">Patron</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Fine</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900">
                      {req.bookTitle}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {req.user?.name || req.user?.email}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">
                      ${Number(req.fineAmount || 0).toFixed(2)}
                    </td>
                    <td className="py-3 flex flex-wrap gap-2">
                      {req.status === 'REQUESTED' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(req.id, 'APPROVED')}
                            className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(req.id, 'CANCELLED')}
                            className="rounded bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-300"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {(req.status === 'APPROVED' ||
                        req.status === 'BORROWED' ||
                        req.status === 'OVERDUE') && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(req.id, 'RETURNED')}
                          className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          Mark Returned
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

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">All Space Bookings</h2>
        {bookings.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No study space bookings yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 text-sm">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {booking.space?.name} &mdash; {booking.date} (
                    {booking.startTime}–{booking.endTime})
                  </p>
                  <p className="text-xs text-slate-500">
                    Booked by {booking.user?.name || booking.user?.email}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  {booking.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}