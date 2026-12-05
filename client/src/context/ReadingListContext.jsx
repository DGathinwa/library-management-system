import { createContext, useContext, useEffect, useReducer } from 'react';

export const ReadingListContext = createContext();

const STORAGE_KEY = 'readingList';

function initReadingList() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      if (!action.payload || state.some((book) => book.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];
    }
    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);
    case 'CLEAR_LIST':
      return [];
    case 'MERGE_BOOKS': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const existingIds = new Set(state.map((book) => book.id));
      const uniqueIncoming = incoming.filter((book) => !existingIds.has(book.id));
      return [...state, ...uniqueIncoming];
    }
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    [],
    initReadingList
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (err) {
      console.error('Failed to persist reading list:', err);
    }
  }, [readingList]);

  const mergeGuestListOnLogin = (userId) => {
    if (!userId) return;
    const userKey = `readingList_user_${userId}`;
    try {
      const savedUserList = JSON.parse(localStorage.getItem(userKey) || '[]');
      const mergedMap = new Map();
      [...savedUserList, ...readingList].forEach((book) => {
        if (book && book.id != null) mergedMap.set(book.id, book);
      });
      const merged = Array.from(mergedMap.values());
      localStorage.setItem(userKey, JSON.stringify(merged));
      dispatch({ type: 'MERGE_BOOKS', payload: merged });
    } catch (err) {
      console.error('Failed to merge guest reading list:', err);
    }
  };

  return (
    <ReadingListContext.Provider
      value={{ readingList, dispatch, mergeGuestListOnLogin }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  return useContext(ReadingListContext);
}