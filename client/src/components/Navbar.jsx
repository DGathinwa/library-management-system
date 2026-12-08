import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ReadingListContext } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { readingList } = useContext(ReadingListContext);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-lg font-bold tracking-tight text-indigo-600">
          City Library Catalog
        </Link>

        <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600">
          <Link to="/" className="hover:text-indigo-600">
            Browse Books
          </Link>

          <Link
            to="/reading-list"
            className="inline-flex items-center gap-1.5 hover:text-indigo-600"
          >
            <span>Reading List</span>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
              {readingList.length}
            </span>
          </Link>

          <Link to="/book-space" className="hover:text-indigo-600">
            Book a Space
          </Link>

          {user?.role === 'LIBRARIAN' && (
  
          <Link to="/admin" className="font-semibold text-amber-700 hover:text-amber-800">
                  Admin
          </Link>
        )}

          {isAuthenticated ? (
            <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
              <span className="text-xs text-slate-500">
                {user?.name || user?.email || 'Patron'}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
              <Link
                to="/login"
                className="rounded-lg px-3 py-1.5 text-slate-700 hover:bg-slate-100"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-white hover:bg-indigo-700"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}