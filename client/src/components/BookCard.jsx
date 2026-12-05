import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();
  const isAvailable = book.availableCopies > 0;
  const isSaved = readingList.some((item) => item.id === book.id);

  const handleToggleReadingList = () => {
    if (isSaved) {
      dispatch({ type: 'REMOVE_BOOK', payload: book.id });
    } else {
      dispatch({ type: 'ADD_BOOK', payload: book });
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {book.genre?.name || 'General'}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
              isAvailable
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {isAvailable
              ? `${book.availableCopies} of ${book.totalCopies} available`
              : 'Checked out'}
          </span>
        </div>

        {book.coverImage && (
          <img
            src={book.coverImage}
            alt={book.title}
            className="mb-4 h-44 w-full rounded-lg object-cover"
          />
        )}

        <h2 className="text-lg font-semibold text-slate-900 line-clamp-2">
          {book.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600">by {book.author}</p>
        {book.isbn && (
          <p className="mt-2 font-mono text-xs text-slate-400">
            ISBN: {book.isbn}
          </p>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-3">
        <Link
          to={`/books/${book.id}`}
          className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-600"
        >
          View Details
        </Link>

        <button
          type="button"
          onClick={handleToggleReadingList}
          className={`inline-flex w-full items-center justify-center rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
            isSaved
              ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {isSaved ? 'In Reading List (Remove)' : '+ Add to Reading List'}
        </button>
      </div>
    </article>
  );
}