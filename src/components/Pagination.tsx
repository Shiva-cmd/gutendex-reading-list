import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  hasPrevious: boolean;
  hasNext: boolean;
  isLoading: boolean;
  onPageChange: (nextPage: number) => void;
}

export function Pagination({
  page,
  hasPrevious,
  hasNext,
  isLoading,
  onPageChange,
}: PaginationProps) {
  if (!hasPrevious && !hasNext) {
    return null;
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="btn btn--secondary"
        disabled={!hasPrevious || isLoading}
        onClick={() => onPageChange(Math.max(1, page - 1))}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span>Previous</span>
      </button>

      <span className="pagination__status">Page {page}</span>

      <button
        type="button"
        className="btn btn--secondary"
        disabled={!hasNext || isLoading}
        onClick={() => onPageChange(page + 1)}
      >
        <span>Next</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
