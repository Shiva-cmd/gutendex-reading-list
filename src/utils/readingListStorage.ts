export const READING_LIST_STORAGE_KEY = 'gutendex_reading_list_v1';

export interface LoadReadingListResult {
  ids: number[];
  recoveredFromCorruption: boolean;
}

export function isValidBookId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

export function deduplicateBookIds(ids: number[]): number[] {
  const seen = new Set<number>();
  const result: number[] = [];
  for (const id of ids) {
    if (isValidBookId(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

/**
 * Reads and validates saved Gutenberg book IDs from localStorage.
 * Gracefully handles malformed JSON, unexpected shapes, non-numeric items, and duplicates.
 */
export function loadReadingListIds(): LoadReadingListResult {
  try {
    const raw = window.localStorage.getItem(READING_LIST_STORAGE_KEY);
    if (raw === null || raw.trim() === '') {
      return { ids: [], recoveredFromCorruption: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ids: [], recoveredFromCorruption: true };
    }

    const validIds: number[] = [];
    const seen = new Set<number>();
    let hadInvalidOrDuplicate = false;

    for (const item of parsed) {
      if (isValidBookId(item)) {
        if (!seen.has(item)) {
          seen.add(item);
          validIds.push(item);
        } else {
          hadInvalidOrDuplicate = true;
        }
      } else {
        hadInvalidOrDuplicate = true;
      }
    }

    return {
      ids: validIds,
      recoveredFromCorruption: hadInvalidOrDuplicate,
    };
  } catch {
    return { ids: [], recoveredFromCorruption: true };
  }
}

/**
 * Persists deduplicated Gutenberg book IDs to localStorage.
 * Throws if localStorage is unavailable or throws (e.g., QuotaExceededError),
 * allowing callers to perform optimistic rollback.
 */
export function saveReadingListIds(ids: number[]): number[] {
  const cleanIds = deduplicateBookIds(ids);
  window.localStorage.setItem(READING_LIST_STORAGE_KEY, JSON.stringify(cleanIds));
  return cleanIds;
}
