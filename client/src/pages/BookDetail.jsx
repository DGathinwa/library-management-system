import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { useReadingList } from '../context/ReadingListContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, dispatch } = useReadingList();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError('');

    axios
      .get(`${API_URL}/books/${id}`)
      .then((res) => {
        if (isMounted) setBook(res.data);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.status === 404
            ? 'That book could not be found in the catalog.'
            : 'Unable to load book details. Check that the backend API is running.'
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="h-5 w-28 rounded-full bg-slate-200" />
        <div className="mt-4 h-8 w-2/3 rounded bg-slate-200" />
        <div className="mt-2 h-5 w-1/3 rounded bg-slate-200" />
        <div className="mt-6 h-24 w-full rounded-lg bg-slate-100" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="font-semibold text-rose-800">{error || 'Book not found'}</p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isAvailable = book.availableCopies > 0;
  const isSaved = readingList.some((item) => item.id === book.id);

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        &larr; Back to Catalog
      </Link>

      <article className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              {book.genre?.name || 'General'}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isAvailable
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {isAvailable ? 'Available for Borrowing' : 'Currently Unavailable'}
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              dispatch({
                type: isSaved ? 'REMOVE_BOOK' : 'ADD_BOOK',
                payload: isSaved ? book.id : book,
              })
            }
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              isSaved
                ? 'border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isSaved ? 'Remove from Reading List' : '+ Add to Reading List'}
          </button>
        </div>

        <h1 className="mt-4 text-3xl font-bold text-slate-900">{book.title}</h1>
        <p className="mt-1 text-lg text-slate-600">by {book.author}</p>

        {book.coverImage && (
          <img
            src={book.coverImage}
            alt={book.title}
            className="mt-6 max-h-80 rounded-xl object-cover"
          />
        )}

        <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              ISBN
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
              {book.isbn || 'N/A'}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Available Copies
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {book.availableCopies}
            </dd>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Total Copies
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {book.totalCopies}
            </dd>
          </div>
        </dl>
      </article>
    </div>
  );
}