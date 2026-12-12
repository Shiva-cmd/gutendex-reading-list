import { useCallback, useEffect, useState ,useRef} from 'react';
import { fetchBooks } from '../api/gutendex';
import { Book, SortOption } from '../types/book';

export interface BrowseFilters {
  search: string;
  languages: string;
  topic: string;
  sort: SortOption;
  page: number;
}

export const DEFAULT_BROWSE_FILTERS: BrowseFilters = {
  search: '',
  languages: '',
  topic: '',
  sort: 'popular',
  page: 1,
};

export interface UseBrowseBooksReturn {
  books: Book[];
  totalCount: number;
  hasNext: boolean;
  hasPrevious: boolean;
  isLoading: boolean;
  error: string | null;
  filters: BrowseFilters;
  setFilters: React.Dispatch<React.SetStateAction<BrowseFilters>>;
  resetFilters: () => void;
  retry: () => void;
}

export function useBrowseBooks(
  onBooksLoaded: (books: Book[]) => void
): UseBrowseBooksReturn {
  const [filters, setFilters] = useState<BrowseFilters>(DEFAULT_BROWSE_FILTERS);
  const onBooksLoadedRef = useRef(onBooksLoaded);

onBooksLoadedRef.current = onBooksLoaded;
  const [books, setBooks] = useState<Book[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_BROWSE_FILTERS);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchBooks(
      {
        page: filters.page,
        search: filters.search,
        languages: filters.languages,
        topic: filters.topic,
        sort: filters.sort,
      },
      controller.signal
    )
      .then((data) => {
        if (controller.signal.aborted) return;
        console.log('API SUCCESS:', filters.page);
        setBooks(data.results);
        setTotalCount(data.count);
        setHasNext(Boolean(data.next));
        setHasPrevious(Boolean(data.previous));
        onBooksLoadedRef.current(data.results);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted){
          console.log('REQUEST CANCELLED:', filters.page);
          return;
        } 
              console.error('API ERROR:', filters.page, err);

        setError(
          err instanceof Error ? err.message : 'Unable to load books from Gutendex.'
        );
        setIsLoading(false);
      });

    return () => {
          console.log('CLEANUP:', filters.page);
      controller.abort();
    };
  }, [  filters.page,
  filters.search,
  filters.languages,
  filters.topic,
  filters.sort,
  reloadKey, onBooksLoaded]);

  return {
    books,
    totalCount,
    hasNext,
    hasPrevious,
    isLoading,
    error,
    filters,
    setFilters,
    resetFilters,
    retry,
  };
}
