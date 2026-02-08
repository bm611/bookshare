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
  return (
    typeof candidate.id === "string" &&
    typeof candidate.title === "string" &&
    Array.isArray(candidate.authors) &&
    candidate.authors.every((author) => typeof author === "string") &&
    isShelf(candidate.shelf) &&
    typeof candidate.addedAt === "string"
  );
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
