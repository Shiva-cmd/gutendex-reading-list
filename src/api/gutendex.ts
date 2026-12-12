import { Book, BooksQueryParams, GutendexResponse } from '../types/book';

// export const GUTENDEX_API_BASE = import.meta.env.DEV
//   ? '/gutendex/books/'
//   : 'https://gutendex.com/books/';
export const GUTENDEX_API_BASE = 'https://gutendex.com/books/';
const MAX_IDS_PER_REQUEST = 32;
const MAX_RETRIES = 2;
const BASE_RETRY_DELAY_MS = 600;
const ATTEMPT_TIMEOUT_MS = 60_000;
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;
const RETRYABLE_STATUS_CODES = new Set([429, 502, 503, 504]);

interface CacheEntry {
  data: GutendexResponse;
  cachedAt: number;
}

const responseCache = new Map<string, CacheEntry>();

function createAbortError(): DOMException {
  return new DOMException('The operation was aborted.', 'AbortError');
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(createAbortError());
    };

    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

function getCachedResponse(url: string): GutendexResponse | null {
  const entry = responseCache.get(url);
  if (!entry) return null;

  if (Date.now() - entry.cachedAt > CACHE_TTL_MS) {
    responseCache.delete(url);
    return null;
  }

  // Refresh insertion order for simple LRU eviction
  responseCache.delete(url);
  responseCache.set(url, entry);
  return entry.data;
}

function setCachedResponse(url: string, data: GutendexResponse): void {
  if (responseCache.has(url)) {
    responseCache.delete(url);
  } else if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) {
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(url, { data, cachedAt: Date.now() });
}


async function fetchWithRetry(
  url: string,
  signal?: AbortSignal
): Promise<Response> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (signal?.aborted) {
      throw createAbortError();
    }

    const attemptController = new AbortController();
    let timedOut = false;

    const onCallerAbort = () => attemptController.abort();

    signal?.addEventListener('abort', onCallerAbort, { once: true });

    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      attemptController.abort();
    }, ATTEMPT_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        signal: attemptController.signal,
      });

      if (response.ok) {
        return response;
      }

      if (
        attempt < MAX_RETRIES &&
        RETRYABLE_STATUS_CODES.has(response.status)
      ) {
        continue;
      }

      throw new Error(
        `Gutendex request failed (${response.status} ${response.statusText})`
      );
    } catch (err) {
      if (signal?.aborted) {
        throw createAbortError();
      }

      const isRetryable =
        timedOut ||
        err instanceof TypeError;

      if (!isRetryable || attempt >= MAX_RETRIES) {
        if (timedOut) {
          throw new Error('Gutendex request timed out. Please try again.');
        }

        throw err;
      }
    } finally {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onCallerAbort);
    }

    await waitWithAbort(
      BASE_RETRY_DELAY_MS * 2 ** attempt,
      signal
    );
  }

  throw new Error('Gutendex request failed after retries.');
}

export function buildGutendexUrl(params: BooksQueryParams): string {
  // Build query parameters explicitly so commas stay literal (e.g. ids=11,12,13,
  // languages=en,fr) and spaces encode as %20, matching Gutendex's canonical URLs.
  const parts: string[] = [];

  if (params.search && params.search.trim()) {
    parts.push(`search=${encodeURIComponent(params.search.trim())}`);
  }
  if (params.languages && params.languages.trim()) {
    const cleanLanguages = params.languages
      .split(',')
      .map((lang) => encodeURIComponent(lang.trim()))
      .filter(Boolean)
      .join(',');
    if (cleanLanguages) {
      parts.push(`languages=${cleanLanguages}`);
    }
  }
  if (params.topic && params.topic.trim()) {
    parts.push(`topic=${encodeURIComponent(params.topic.trim())}`);
  }
  if (params.sort && params.sort !== 'popular') {
    parts.push(`sort=${encodeURIComponent(params.sort)}`);
  }
  if (params.ids && params.ids.length > 0) {
    parts.push(`ids=${params.ids.join(',')}`);
  }
  if (params.page && params.page > 1) {
    parts.push(`page=${params.page}`);
  }

  return parts.length > 0
    ? `${GUTENDEX_API_BASE}?${parts.join('&')}`
    : GUTENDEX_API_BASE;
}

export async function fetchBooks(
  params: BooksQueryParams = {},
  signal?: AbortSignal
): Promise<GutendexResponse> {
  if (signal?.aborted) {
    throw createAbortError();
  }

  const url = buildGutendexUrl(params);
  console.log("fetching url",params, url)
  console.log("urls",url)
  const cached = getCachedResponse(url);
  if (cached) {
    return cached;
  }

  const response = await fetchWithRetry(url, signal);
  const data = (await response.json()) as GutendexResponse;
  setCachedResponse(url, data);
  return data;
}

/**
 * Fetches full book details for a list of Gutenberg IDs using ?ids=<bookId,...>.
 * Chunks requests in batches of 32 so all IDs are resolved reliably even for large reading lists.
 */
export async function fetchBooksByIds(
  ids: number[],
  signal?: AbortSignal
): Promise<Book[]> {
  const uniqueIds = Array.from(new Set(ids)).filter(
    (id) => Number.isInteger(id) && id > 0
  );
  if (uniqueIds.length === 0) {
    return [];
  }

  // Sort IDs for canonical URL/cache keys regardless of the order saved
  const sortedIds = [...uniqueIds].sort((a, b) => a - b);
  const chunks: number[][] = [];
  for (let i = 0; i < sortedIds.length; i += MAX_IDS_PER_REQUEST) {
    chunks.push(sortedIds.slice(i, i + MAX_IDS_PER_REQUEST));
  }

  const responses = await Promise.all(
    chunks.map((chunk) => fetchBooks({ ids: chunk }, signal))
  );

  const byId = new Map<number, Book>();
  for (const res of responses) {
    for (const book of res.results) {
      byId.set(book.id, book);
    }
  }

  // Preserve requested ID order for books found
  return uniqueIds
    .map((id) => byId.get(id))
    .filter((book): book is Book => book !== undefined);
}

export function getBookCoverUrl(book: Book): string | null {
  return book.formats['image/jpeg'] ?? null;
}

export function getBookReadUrl(book: Book): string | null {
  return (
    book.formats['text/html'] ??
    book.formats['text/html; charset=utf-8'] ??
    book.formats['application/epub+zip'] ??
    book.formats['text/plain; charset=utf-8'] ??
    book.formats['text/plain'] ??
    null
  );
}

export function formatAuthors(book: Book): string {
  if (!book.authors || book.authors.length === 0) {
    return 'Unknown Author';
  }
  return book.authors.map((author) => author.name).join('; ');
}
