export interface Author {
  name: string;
  birth_year: number | null;
  death_year: number | null;
}

export interface Book {
  id: number;
  title: string;
  authors: Author[];
  summaries?: string[];
  translators: Author[];
  subjects: string[];
  bookshelves: string[];
  languages: string[];
  copyright: boolean | null;
  media_type: string;
  formats: Record<string, string>;
  download_count: number;
}

export interface GutendexResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Book[];
}

export type SortOption = 'popular' | 'ascending' | 'descending';

export interface BooksQueryParams {
  page?: number;
  search?: string;
  languages?: string;
  topic?: string;
  sort?: SortOption;
  ids?: number[];
}

export interface ToastMessage {
  id: string;
  type: 'error' | 'info' | 'success';
  message: string;
}
