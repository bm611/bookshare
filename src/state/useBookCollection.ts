import { useEffect, useMemo, useState } from "react";
import type { BookSummary, CollectionEntry, Shelf } from "../types/book";
import { SHELVES } from "../types/book";
import { loadCollection, saveCollection } from "../storage/collectionStorage";

export function addBookToEntries(
  entries: CollectionEntry[],
  book: BookSummary,
  shelf: Shelf,
  nowIso: string = new Date().toISOString()
): CollectionEntry[] {
  const existing = entries.find((entry) => entry.id === book.id);

  if (existing) {
    return entries.map((entry) =>
      entry.id === book.id ? { ...entry, ...book, shelf } : entry
    );
  }

  return [{ ...book, shelf, addedAt: nowIso }, ...entries];
}

export function moveBookInEntries(
  entries: CollectionEntry[],
  id: string,
  shelf: Shelf
): CollectionEntry[] {
  return entries.map((entry) => (entry.id === id ? { ...entry, shelf } : entry));
}

export function removeBookFromEntries(
  entries: CollectionEntry[],
  id: string
): CollectionEntry[] {
  return entries.filter((entry) => entry.id !== id);
}

export function useBookCollection() {
  const [entries, setEntries] = useState<CollectionEntry[]>(() => loadCollection());

  useEffect(() => {
    saveCollection(entries);
  }, [entries]);

  const entriesByShelf = useMemo(
    () =>
      Object.fromEntries(
        SHELVES.map((shelf) => [
          shelf,
          entries.filter((entry) => entry.shelf === shelf)
        ])
      ) as Record<Shelf, CollectionEntry[]>,
    [entries]
  );

  const addBook = (book: BookSummary, shelf: Shelf) => {
    setEntries((current) => addBookToEntries(current, book, shelf));
  };

  const moveBook = (id: string, shelf: Shelf) => {
    setEntries((current) => moveBookInEntries(current, id, shelf));
  };

  const removeBook = (id: string) => {
    setEntries((current) => removeBookFromEntries(current, id));
  };

  return {
    entries,
    entriesByShelf,
    addBook,
    moveBook,
    removeBook
  };
}
