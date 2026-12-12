import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchBooksByIds } from '../api/gutendex';
import { Book, ToastMessage } from '../types/book';
import {
  loadReadingListIds,
  saveReadingListIds,
} from '../utils/readingListStorage';

export interface UseReadingListReturn {
  readingListIds: number[];
  savedIdSet: Set<number>;
  savedBooks: Array<{ id: number; book: Book | null }>;
  missingIds: number[];
  isLoadingMissing: boolean;
  missingError: string | null;
  toasts: ToastMessage[];
  dismissToast: (toastId: string) => void;
  addBook: (book: Book) => void;
  removeBook: (bookId: number) => void;
  clearReadingList: () => void;
  cacheBooks: (books: Book[]) => void;
  ensureMissingBooksLoaded: () => void;
  retryMissingBooks: () => void;
}

export function useReadingList(activeTab: 'browse' | 'reading-list'): UseReadingListReturn {
  const initialLoad = useMemo(() => loadReadingListIds(), []);

  const [readingListIds, setReadingListIds] = useState<number[]>(initialLoad.ids);
  const readingListIdsRef = useRef<number[]>(initialLoad.ids);

  const [bookCache, setBookCache] = useState<Record<number, Book>>({});
  const bookCacheRef = useRef<Record<number, Book>>({});

  const [unresolvedIds, setUnresolvedIds] = useState<Set<number>>(() => new Set());
  const [isLoadingMissing, setIsLoadingMissing] = useState(false);
  const [missingError, setMissingError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [toasts, setToasts] = useState<ToastMessage[]>(() => {
    if (!initialLoad.recoveredFromCorruption) {
      return [
        {
          id: 'storage-recovery',
          type: 'info',
          message:
            'Corrupted or duplicate reading list data was found in localStorage and safely cleaned up.',
        },
      ];
    }
    return [];
  });

  const pushToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((toastId: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  // Auto-dismiss non-error toasts after 5 seconds; keep error toasts a bit longer (7s)
  useEffect(() => {
    if (toasts.length === 0) return;
    const latest = toasts[toasts.length - 1];
    const delay = latest.type === 'error' ? 7000 : 5000;
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== latest.id));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [toasts]);

  // If we recovered from corrupted storage on startup, attempt to write back the sanitized list
  useEffect(() => {
    if (initialLoad.recoveredFromCorruption) {
      try {
        saveReadingListIds(initialLoad.ids);
      } catch {
        // Ignore cleanup failure on boot; user can still use the app in-memory
      }
    }
  }, [initialLoad]);

  const cacheBooks = useCallback((books: Book[]) => {
    if (books.length === 0) return;
    setBookCache((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const book of books) {
        if (!next[book.id]) {
          next[book.id] = book;
          changed = true;
        }
      }
      if (changed) {
        bookCacheRef.current = next;
        return next;
      }
      return prev;
    });
  }, []);

  const addBook = useCallback(
    (book: Book) => {
      const prevIds = readingListIdsRef.current;
      // Requirement 8: Prevent duplicate entries
      if (prevIds.includes(book.id)) {
        return;
      }

      // Cache book details immediately
      cacheBooks([book]);

      const nextIds = [book.id, ...prevIds];

      // Requirement 6: Optimistic UI update
      readingListIdsRef.current = nextIds;
      setReadingListIds(nextIds);

      try {
        saveReadingListIds(nextIds);
      } catch (err) {
        // Roll back on persistence failure
        readingListIdsRef.current = prevIds;
        setReadingListIds(prevIds);
        const detail = err instanceof Error ? err.message : 'Storage unavailable';
        pushToast(
          'error',
          `Could not save "${book.title}" to your Reading List (${detail}). Your change was rolled back.`
        );
      }
    },
    [cacheBooks, pushToast]
  );

  const removeBook = useCallback(
    (bookId: number) => {
      const prevIds = readingListIdsRef.current;
      if (!prevIds.includes(bookId)) {
        return;
      }

      const nextIds = prevIds.filter((id) => id !== bookId);

      // Requirement 6: Optimistic UI update
      readingListIdsRef.current = nextIds;
      setReadingListIds(nextIds);

      try {
        saveReadingListIds(nextIds);
      } catch (err) {
        // Roll back on persistence failure
        readingListIdsRef.current = prevIds;
        setReadingListIds(prevIds);
        const detail = err instanceof Error ? err.message : 'Storage unavailable';
        const title = bookCacheRef.current[bookId]?.title ?? `Book #${bookId}`;
        pushToast(
          'error',
          `Could not remove "${title}" from your Reading List (${detail}). Your change was rolled back.`
        );
      }
    },
    [pushToast]
  );

  const clearReadingList = useCallback(() => {
    const prevIds = readingListIdsRef.current;
    if (prevIds.length === 0) {
      return;
    }

    // Optimistic UI update
    readingListIdsRef.current = [];
    setReadingListIds([]);

    try {
      saveReadingListIds([]);
    } catch (err) {
      // Roll back on persistence failure
      readingListIdsRef.current = prevIds;
      setReadingListIds(prevIds);
      const detail = err instanceof Error ? err.message : 'Storage unavailable';
      pushToast(
        'error',
        `Could not clear your Reading List (${detail}). Your saved books were restored.`
      );
    }
  }, [pushToast]);

  const missingIds = useMemo(
    () =>
      readingListIds.filter(
        (id) => !bookCache[id] && !unresolvedIds.has(id)
      ),
    [readingListIds, bookCache, unresolvedIds]
  );

  const ensureMissingBooksLoaded = useCallback(() => {
    setRetryToken((n) => n + 1);
  }, []);

  const retryMissingBooks = useCallback(() => {
    setUnresolvedIds(new Set());
    setMissingError(null);
    setRetryToken((n) => n + 1);
  }, []);

  // Requirement 7: When the Reading List view is active (or triggered) and there are saved IDs
  // not present in the loaded API pages/cache, fetch their details using ?ids=<bookId,...>.
  useEffect(() => {
    if (activeTab !== 'reading-list') return;
    if (missingIds.length === 0) {
      setIsLoadingMissing(false);
      return;
    }

    const controller = new AbortController();
    const idsToFetch = [...missingIds];

    setIsLoadingMissing(true);
    setMissingError(null);

    fetchBooksByIds(idsToFetch, controller.signal)
      .then((fetchedBooks) => {
        if (controller.signal.aborted) return;

        cacheBooks(fetchedBooks);

        const foundIds = new Set(fetchedBooks.map((b) => b.id));
        const notFound = idsToFetch.filter((id) => !foundIds.has(id));
        if (notFound.length > 0) {
          setUnresolvedIds((prev) => {
            const next = new Set(prev);
            for (const id of notFound) next.add(id);
            return next;
          });
        }
        setIsLoadingMissing(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Failed to load details for saved books.';
        setMissingError(message);
        setIsLoadingMissing(false);
      });

    return () => {
      controller.abort();
    };
  }, [activeTab, missingIds, retryToken, cacheBooks]);

  const savedIdSet = useMemo(() => new Set(readingListIds), [readingListIds]);

  const savedBooks = useMemo(
    () =>
      readingListIds.map((id) => ({
        id,
        book: bookCache[id] ?? null,
      })),
    [readingListIds, bookCache]
  );

  return {
    readingListIds,
    savedIdSet,
    savedBooks,
    missingIds,
    isLoadingMissing,
    missingError,
    toasts,
    dismissToast,
    addBook,
    removeBook,
    clearReadingList,
    cacheBooks,
    ensureMissingBooksLoaded,
    retryMissingBooks,
  };
}
