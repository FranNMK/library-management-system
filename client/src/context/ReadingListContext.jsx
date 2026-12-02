import { createContext, useContext, useReducer, useEffect } from 'react';

const STORAGE_KEY = 'lib_reading_list';

// ── Reducer ──────────────────────────────────────────────────────────────────
function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      // Prevent duplicates
      if (state.some((b) => b.id === action.book.id)) return state;
      return [...state, action.book];
    }
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.bookId);
    case 'CLEAR_LIST':
      return [];
    // Stretch: merge a guest list into the authenticated session
    case 'MERGE_LIST': {
      const existing = new Set(state.map((b) => b.id));
      const incoming = action.books.filter((b) => !existing.has(b.id));
      return [...state, ...incoming];
    }
    default:
      return state;
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const ReadingListContext = createContext(null);

export function ReadingListProvider({ children }) {
  const [list, dispatch] = useReducer(readingListReducer, undefined, loadFromStorage);

  // Persist every change to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }, [list]);

  const addBook    = (book)   => dispatch({ type: 'ADD_BOOK', book });
  const removeBook = (bookId) => dispatch({ type: 'REMOVE_BOOK', bookId });
  const clearList  = ()       => dispatch({ type: 'CLEAR_LIST' });
  // Stretch: merge a guest list (called from LoginPage after successful login)
  const mergeList  = (books)  => dispatch({ type: 'MERGE_LIST', books });

  return (
    <ReadingListContext.Provider value={{ list, addBook, removeBook, clearList, mergeList }}>
      {children}
    </ReadingListContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>');
  return ctx;
}
