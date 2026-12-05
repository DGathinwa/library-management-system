import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError('');

    const params = {};
    if (genreId) params.genreId = genreId;
    if (search) params.search = search;

    axios
      .get(`${API_URL}/books`, { params })
      .then((res) => {
        if (!isMounted) return;
        // Supports both paginated { items: [...] } and flat array responses
        const data = Array.isArray(res.data) ? res.data : res.data.items || [];
        setBooks(data);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(
          err.response?.data?.message ||
            'Unable to load books. Make sure the NestJS API is running on port 3000.'
        );
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    const copy = [...books];
    if (sortBy === 'title') {
      copy.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'author') {
      copy.sort((a, b) => a.author.localeCompare(b.author));
    }
    return copy;
  }, [books, sortBy]);

  if (loading) {
    return (
      <div
        aria-label="Loading books"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-4 flex justify-between">
              <div className="h-5 w-24 rounded-full bg-slate-200" />
              <div className="h-5 w-20 rounded-full bg-slate-200" />
            </div>
            <div className="h-6 w-3/4 rounded bg-slate-200" />
            <div className="mt-2 h-4 w-1/2 rounded bg-slate-200" />
            <div className="mt-4 h-3 w-1/3 rounded bg-slate-100" />
            <div className="mt-6 h-9 w-full rounded-lg bg-slate-200" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800"
      >
        <p className="font-semibold">Failed to load catalog</p>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h3 className="text-base font-semibold text-slate-900">No books found</h3>
        <p className="mt-1 text-sm text-slate-500">
          Try adjusting your search query or clearing the active genre filter.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}