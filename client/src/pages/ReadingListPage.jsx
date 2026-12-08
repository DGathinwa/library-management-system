import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();
  const { token } = useAuth();
  const [myRequests, setMyRequests] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submittingId, setSubmittingId] = useState(null);

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const loadMyRequests = () => {
    if (!token) return;
    axios
      .get(`${API_URL}/borrow-requests/my`, authHeaders)
      .then((res) => setMyRequests(Array.isArray(res.data) ? res.data : []))
      .catch((err) => console.error('Failed to load borrow requests:', err));
  };

  useEffect(() => {
    loadMyRequests();
  }, [token]);

  const handleRequestBorrow = async (book) => {
    setStatusMessage('');
    setErrorMessage('');
    setSubmittingId(book.id);

    try {
      await axios.post(
        `${API_URL}/borrow-requests`,
        { bookId: Number(book.id) },
        authHeaders
      );
      dispatch({ type: 'REMOVE_BOOK', payload: book.id });
      setStatusMessage(`Borrow request submitted for "${book.title}".`);
      loadMyRequests();
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || 'Unable to submit borrow request.'
      );
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <section className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My Reading List</h1>
            <p className="mt-1 text-sm text-slate-600">
              Submit borrow requests directly from your saved books.
            </p>
          </div>

          {readingList.length > 0 && (
            <button
              type="button"
              onClick={() => dispatch({ type: 'CLEAR_LIST' })}
              className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              Clear List
            </button>
          )}
        </div>

        {statusMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        {readingList.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              Your reading list is empty
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Browse the catalog and add books you want to borrow.
            </p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {readingList.map((book) => (
              <div
                key={book.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <Link
                    to={`/books/${book.id}`}
                    className="text-base font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {book.title}
                  </Link>
                  <p className="text-sm text-slate-600">by {book.author}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submittingId === book.id}
                    onClick={() => handleRequestBorrow(book)}
                    className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {submittingId === book.id ? 'Requesting...' : 'Request Borrow'}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'REMOVE_BOOK', payload: book.id })
                    }
                    className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">My Borrow Requests</h2>
        {myRequests.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No borrow requests submitted yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {myRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{req.bookTitle}</p>
                  <p className="text-xs text-slate-500">
                    by {req.bookAuthor} &bull; Due:{' '}
                    {req.dueDate
                      ? new Date(req.dueDate).toLocaleDateString()
                      : 'Pending'}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {req.fineAmount > 0 && (
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                      Fine: ${req.fineAmount.toFixed(2)}
                    </span>
                  )}
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}