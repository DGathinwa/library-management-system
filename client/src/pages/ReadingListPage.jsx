import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Reading List</h1>
          <p className="mt-1 text-sm text-slate-600">
            Books saved here persist across reloads in your browser.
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

      {readingList.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-base font-semibold text-slate-900">
            Your reading list is empty
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Browse the catalog and add books you want to borrow or read next.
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

              <button
                type="button"
                onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}
                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}