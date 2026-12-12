import { useState } from 'react';
import { AlertTriangle, BookX, RefreshCw } from 'lucide-react';
import { BookCard } from './components/BookCard';
import { FilterBar } from './components/FilterBar';
import { ActiveTab, Header } from './components/Header';
import { Pagination } from './components/Pagination';
import { ReadingListView } from './components/ReadingListView';
import { ToastContainer } from './components/ToastContainer';
import { useBrowseBooks } from './hooks/useBrowseBooks';
import { useReadingList } from './hooks/useReadingList';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('browse');

  const {
    readingListIds,
    savedIdSet,
    savedBooks,
    isLoadingMissing,
    missingError,
    toasts,
    dismissToast,
    addBook,
    removeBook,
    clearReadingList,
    cacheBooks,
    retryMissingBooks,
  } = useReadingList(activeTab);

  const {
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
  } = useBrowseBooks(cacheBooks);

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        readingListCount={readingListIds.length}
      />

      <main className="app-main">
        {activeTab === 'browse' ? (
          <section
            id="panel-browse"
            role="tabpanel"
            aria-labelledby="tab-browse"
            className="browse-view"
          >
            <FilterBar
              filters={filters}
              totalCount={totalCount}
              isLoading={isLoading}
              onUpdateFilters={setFilters}
              onResetFilters={resetFilters}
            />

            {error && (
              <div className="status-banner status-banner--error" role="alert">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>Failed to load books: {error}</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={retry}
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {isLoading ? (
              <div
                className="books-grid"
                aria-busy="true"
                aria-label="Loading books"
              >
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="book-card-skeleton" aria-hidden="true">
                    <div className="skeleton-cover" />
                    <div className="skeleton-line skeleton-line--short" />
                    <div className="skeleton-line skeleton-line--title" />
                    <div className="skeleton-line skeleton-line--medium" />
                    <div className="skeleton-btn" />
                  </div>
                ))}
              </div>
            ) : !error && books.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon" aria-hidden="true">
                  <BookX size={34} />
                </div>
                <h2 className="empty-state__title">No matching books found</h2>
                <p className="empty-state__desc">
                  Try adjusting your search query, language, or topic filter.
                </p>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={resetFilters}
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="books-grid">
                  {books.map((book) => (
                    <BookCard
                      key={book.id}
                      book={book}
                      isSaved={savedIdSet.has(book.id)}
                      onAdd={addBook}
                      onRemove={removeBook}
                      variant="browse"
                    />
                  ))}
                </div>

                <Pagination
                  page={filters.page}
                  hasPrevious={hasPrevious}
                  hasNext={hasNext}
                  isLoading={isLoading}
                  onPageChange={(nextPage) =>
                    setFilters((prev) => ({ ...prev, page: nextPage }))
                  }
                />
              </>
            )}
          </section>
        ) : (
          <ReadingListView
            savedBooks={savedBooks}
            isLoadingMissing={isLoadingMissing}
            missingError={missingError}
            onRemoveBook={removeBook}
            onClearAll={clearReadingList}
            onRetryMissing={retryMissingBooks}
            onBrowseBooks={() => setActiveTab('browse')}
          />
        )}
      </main>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
