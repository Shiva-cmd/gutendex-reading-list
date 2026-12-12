import { useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Download,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { formatAuthors, getBookCoverUrl, getBookReadUrl } from '../api/gutendex';
import { Book } from '../types/book';

interface BookCardProps {
  book: Book;
  isSaved: boolean;
  onAdd: (book: Book) => void;
  onRemove: (bookId: number) => void;
  variant?: 'browse' | 'reading-list';
}

export function BookCard({
  book,
  isSaved,
  onAdd,
  onRemove,
  variant = 'browse',
}: BookCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const coverUrl = getBookCoverUrl(book);
  const readUrl = getBookReadUrl(book);
  const authors = formatAuthors(book);
  const tags = [...(book.bookshelves ?? []), ...(book.subjects ?? [])].slice(0, 2);

  const handleToggle = () => {
    if (isSaved) {
      onRemove(book.id);
    } else {
      onAdd(book);
    }
  };

  return (
    <article
      className={`book-card ${isSaved ? 'book-card--saved' : ''}`}
      data-testid={`book-card-${book.id}`}
      data-saved={isSaved ? 'true' : 'false'}
    >
      <div className="book-card__cover-wrap">
        {coverUrl && !imgFailed ? (
          <img
            src={coverUrl}
            alt={`Cover of ${book.title}`}
            className="book-card__cover"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="book-card__cover-fallback" aria-hidden="true">
            <BookOpen size={28} />
            <span>#{book.id}</span>
          </div>
        )}

        {isSaved && (
          <span className="saved-badge" aria-label="Saved in Reading List">
            <BookmarkCheck size={13} aria-hidden="true" />
            <span>Saved</span>
          </span>
        )}
      </div>

      <div className="book-card__body">
        <div className="book-card__top-meta">
          <span className="book-card__id">Gutenberg #{book.id}</span>
          {book.languages.length > 0 && (
            <span className="book-card__langs">
              {book.languages.join(', ').toUpperCase()}
            </span>
          )}
        </div>

        <h3 className="book-card__title" title={book.title}>
          {book.title}
        </h3>

        <p className="book-card__author" title={authors}>
          {authors}
        </p>

        {tags.length > 0 && (
          <div className="book-card__tags">
            {tags.map((tag) => (
              <span key={tag} className="book-tag" title={tag}>
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="book-card__stats">
          <span className="book-card__downloads">
            <Download size={13} aria-hidden="true" />
            <span>{book.download_count.toLocaleString()} downloads</span>
          </span>
          {readUrl && (
            <a
              href={readUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="book-card__read-link"
            >
              <span>Read</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="book-card__footer">
          {variant === 'reading-list' ? (
            <button
              type="button"
              className="btn btn--danger-outline btn--full"
              onClick={() => onRemove(book.id)}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Remove from Reading List</span>
            </button>
          ) : (
            <button
              type="button"
              className={`btn btn--full ${isSaved ? 'btn--saved' : 'btn--primary'}`}
              onClick={handleToggle}
              aria-pressed={isSaved}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck size={16} aria-hidden="true" />
                  <span>Remove from Reading List</span>
                </>
              ) : (
                <>
                  <BookmarkPlus size={16} aria-hidden="true" />
                  <span>Add to Reading List</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
