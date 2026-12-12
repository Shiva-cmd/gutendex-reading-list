import { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  Compass,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Book } from '../types/book';
import { BookCard } from './BookCard';

interface ReadingListViewProps {
  savedBooks: Array<{ id: number; book: Book | null }>;
  isLoadingMissing: boolean;
  missingError: string | null;
  onRemoveBook: (bookId: number) => void;
  onClearAll: () => void;
  onRetryMissing: () => void;
  onBrowseBooks: () => void;
}

export function ReadingListView({
  savedBooks,
  isLoadingMissing,
  missingError,
  onRemoveBook,
  onClearAll,
  onRetryMissing,
  onBrowseBooks,
}: ReadingListViewProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleConfirmClear = () => {
    setConfirmingClear(false);
    onClearAll();
  };

  if (savedBooks.length === 0) {
    return (
      <section
        id="panel-reading-list"
        role="tabpanel"
        aria-labelledby="tab-reading-list"
        className="reading-list-empty"
      >
        <div className="empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            <BookMarked size={36} />
          </div>
          <h2 className="empty-state__title">Your reading list is empty</h2>
          <p className="empty-state__desc">
            Save classics from the catalog to build your personal Project Gutenberg
            reading list. Your saved books stay persisted in this browser.
          </p>
          <button
            type="button"
            className="btn btn--primary"
            onClick={onBrowseBooks}
          >
            <Compass size={16} aria-hidden="true" />
            <span>Browse Popular Books</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="panel-reading-list"
      role="tabpanel"
      aria-labelledby="tab-reading-list"
      className="reading-list-view"
    >
      <div className="reading-list-toolbar">
        <div>
          <h2 className="section-heading">Your Reading List</h2>
          <p className="section-subheading">
            {savedBooks.length} {savedBooks.length === 1 ? 'book' : 'books'} saved
            locally
          </p>
        </div>

        <div className="reading-list-toolbar__actions">
          {!confirmingClear ? (
            <button
              type="button"
              className="btn btn--danger-outline"
              onClick={() => setConfirmingClear(true)}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Clear Reading List</span>
            </button>
          ) : (
            <div
              className="confirm-inline"
              role="alertdialog"
              aria-labelledby="clear-confirm-title"
            >
              <span id="clear-confirm-title" className="confirm-inline__text">
                Clear all {savedBooks.length} saved{' '}
                {savedBooks.length === 1 ? 'book' : 'books'}?
              </span>
              <button
                type="button"
                className="btn btn--danger"
                onClick={handleConfirmClear}
              >
                Confirm Clear
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setConfirmingClear(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {isLoadingMissing && (
        <div className="status-banner status-banner--info" role="status">
          <Loader2 size={16} className="spin" aria-hidden="true" />
          <span>Fetching details for saved books from Gutendex...</span>
        </div>
      )}

      {missingError && (
        <div className="status-banner status-banner--error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>Could not load some saved book details: {missingError}</span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={onRetryMissing}
          >
            <RefreshCw size={14} aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="books-grid">
        {savedBooks.map(({ id, book }) =>
          book ? (
            <BookCard
              key={id}
              book={book}
              isSaved={true}
              onAdd={() => {}}
              onRemove={onRemoveBook}
              variant="reading-list"
            />
          ) : (
            <article
              key={id}
              className="book-card book-card--saved book-card--unresolved"
              data-testid={`book-card-${id}`}
            >
              <div className="book-card__body">
                <div className="book-card__top-meta">
                  <span className="book-card__id">Gutenberg #{id}</span>
                  <span className="saved-badge saved-badge--inline">Saved</span>
                </div>
                <h3 className="book-card__title">Book #{id}</h3>
                <p className="book-card__author">
                  {isLoadingMissing
                    ? 'Loading book details from Gutendex...'
                    : 'Book details are currently unavailable.'}
                </p>
                <div className="book-card__footer">
                  <button
                    type="button"
                    className="btn btn--danger-outline btn--full"
                    onClick={() => onRemoveBook(id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    <span>Remove from Reading List</span>
                  </button>
                </div>
              </div>
            </article>
          )
        )}
      </div>
    </section>
  );
}
