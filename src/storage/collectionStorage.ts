import type { CollectionEntry, Shelf } from "../types/book";

export const COLLECTION_STORAGE_KEY = "bookshare.collection.v1";

function isShelf(value: unknown): value is Shelf {
  return value === "willRead" || value === "reading" || value === "read";
}

function isCollectionEntry(value: unknown): value is CollectionEntry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<CollectionEntry>;
  if (
    typeof candidate.id !== "string" ||
    typeof candidate.title !== "string" ||
    !Array.isArray(candidate.authors) ||
    !candidate.authors.every((author) => typeof author === "string") ||
    !isShelf(candidate.shelf) ||
    typeof candidate.addedAt !== "string"
  ) {
    return false;
  }

  // Validate optional fields if present
  if (candidate.rating !== undefined && (typeof candidate.rating !== "number" || candidate.rating < 1 || candidate.rating > 5)) {
    return false;
  }

  if (candidate.notes !== undefined && typeof candidate.notes !== "string") {
    return false;
  }

  if (candidate.tags !== undefined && (!Array.isArray(candidate.tags) || !candidate.tags.every((tag) => typeof tag === "string"))) {
    return false;
  }

  if (candidate.progress !== undefined) {
    if (
      typeof candidate.progress !== "object" ||
      candidate.progress === null ||
      typeof candidate.progress.currentPage !== "number" ||
      (candidate.progress.totalPages !== undefined && typeof candidate.progress.totalPages !== "number")
    ) {
      return false;
    }
  }

  return true;
}

export function loadCollection(): CollectionEntry[] {
  try {
    const raw = localStorage.getItem(COLLECTION_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isCollectionEntry);
  } catch {
    return [];
  }
}

export function saveCollection(entries: CollectionEntry[]): void {
  localStorage.setItem(COLLECTION_STORAGE_KEY, JSON.stringify(entries));
}
