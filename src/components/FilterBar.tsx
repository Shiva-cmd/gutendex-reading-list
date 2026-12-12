import { FormEvent, useEffect, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { BrowseFilters, DEFAULT_BROWSE_FILTERS } from '../hooks/useBrowseBooks';
import { SortOption } from '../types/book';

interface FilterBarProps {
  filters: BrowseFilters;
  totalCount: number;
  isLoading: boolean;
  onUpdateFilters: React.Dispatch<React.SetStateAction<BrowseFilters>>;
  onResetFilters: () => void;
}

const LANGUAGE_OPTIONS = [
  { value: '', label: 'All languages' },
  { value: 'en', label: 'English (en)' },
  { value: 'fr', label: 'French (fr)' },
  { value: 'de', label: 'German (de)' },
  { value: 'es', label: 'Spanish (es)' },
  { value: 'it', label: 'Italian (it)' },
  { value: 'pt', label: 'Portuguese (pt)' },
  { value: 'en,fr', label: 'English & French (en,fr)' },
];

export function FilterBar({
  filters,
  totalCount,
  isLoading,
  onUpdateFilters,
  onResetFilters,
}: FilterBarProps) {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [topicInput, setTopicInput] = useState(filters.topic);

  useEffect(() => {
    setSearchInput(filters.search);
  }, [filters.search]);

  useEffect(() => {
    setTopicInput(filters.topic);
  }, [filters.topic]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onUpdateFilters((prev) => ({
      ...prev,
      search: searchInput.trim(),
      topic: topicInput.trim(),
      page: 1,
    }));
  };

  const handleClearSearch = () => {
    setSearchInput('');
    if (filters.search !== '') {
      onUpdateFilters((prev) => ({ ...prev, search: '', page: 1 }));
    }
  };

  const hasActiveFilters =
    filters.search !== DEFAULT_BROWSE_FILTERS.search ||
    filters.languages !== DEFAULT_BROWSE_FILTERS.languages ||
    filters.topic !== DEFAULT_BROWSE_FILTERS.topic ||
    filters.sort !== DEFAULT_BROWSE_FILTERS.sort;

  return (
    <section className="filter-bar" aria-label="Catalog filters">
      <form className="filter-bar__form" onSubmit={handleSubmit}>
        <div className="filter-field filter-field--search">
          <label htmlFor="search-books" className="filter-field__label">
            Search title or author
          </label>
          <div className="input-with-icon">
            <Search size={16} className="input-with-icon__left" aria-hidden="true" />
            <input
              id="search-books"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="e.g. Sherlock Holmes, Austen..."
              className="filter-input"
            />
            {searchInput && (
              <button
                type="button"
                className="input-clear-btn"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-topic" className="filter-field__label">
            Topic / bookshelf
          </label>
          <input
            id="filter-topic"
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="e.g. children, fiction"
            className="filter-input"
          />
        </div>

        <div className="filter-field">
          <label htmlFor="filter-language" className="filter-field__label">
            Language
          </label>
          <select
            id="filter-language"
            value={filters.languages}
            onChange={(e) =>
              onUpdateFilters((prev) => ({
                ...prev,
                languages: e.target.value,
                page: 1,
              }))
            }
            className="filter-select"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-sort" className="filter-field__label">
            Sort by
          </label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) =>
              onUpdateFilters((prev) => ({
                ...prev,
                sort: e.target.value as SortOption,
                page: 1,
              }))
            }
            className="filter-select"
          >
            <option value="popular">Most Popular</option>
            <option value="ascending">Gutenberg ID (Ascending)</option>
            <option value="descending">Gutenberg ID (Descending)</option>
          </select>
        </div>

        <div className="filter-bar__actions">
          <button type="submit" className="btn btn--primary">
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>Apply</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={onResetFilters}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </form>

      <div className="filter-bar__meta">
        <span>
          {isLoading
            ? 'Fetching books from Gutendex...'
            : `${totalCount.toLocaleString()} matching ${totalCount === 1 ? 'book' : 'books'}`}
        </span>
        {filters.page > 1 && <span>Page {filters.page}</span>}
      </div>
    </section>
  );
}
