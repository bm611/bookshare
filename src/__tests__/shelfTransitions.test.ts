import { describe, expect, it } from "vitest";
import {
  addBookToEntries,
  moveBookInEntries,
  removeBookFromEntries
} from "../state/useBookCollection";
import type { BookSummary, CollectionEntry } from "../types/book";

const sampleBook: BookSummary = {
  id: "book-1",
  title: "Sample",
  authors: ["Someone"]
};

describe("shelf transitions", () => {
  it("adds a new book with the target shelf", () => {
    const entries = addBookToEntries([], sampleBook, "reading", "2026-02-01T00:00:00.000Z");

    expect(entries).toHaveLength(1);
    expect(entries[0].shelf).toBe("reading");
    expect(entries[0].addedAt).toBe("2026-02-01T00:00:00.000Z");
  });

  it("adding an existing book updates shelf and avoids duplicates", () => {
    const existing: CollectionEntry[] = [
      {
        ...sampleBook,
        shelf: "willRead",
        addedAt: "2026-02-01T00:00:00.000Z"
      }
    ];

    const updated = addBookToEntries(existing, sampleBook, "read", "2026-02-02T00:00:00.000Z");

    expect(updated).toHaveLength(1);
    expect(updated[0].shelf).toBe("read");
    expect(updated[0].addedAt).toBe("2026-02-01T00:00:00.000Z");
  });

  it("moves a book between shelves", () => {
    const existing: CollectionEntry[] = [
      {
        ...sampleBook,
        shelf: "willRead",
        addedAt: "2026-02-01T00:00:00.000Z"
      }
    ];

    const moved = moveBookInEntries(existing, sampleBook.id, "reading");
    expect(moved[0].shelf).toBe("reading");
  });

  it("removes a book by id", () => {
    const existing: CollectionEntry[] = [
      {
        ...sampleBook,
        shelf: "willRead",
        addedAt: "2026-02-01T00:00:00.000Z"
      },
      {
        id: "book-2",
        title: "Another",
        authors: ["Other"],
        shelf: "read",
        addedAt: "2026-02-01T00:00:00.000Z"
      }
    ];

    const next = removeBookFromEntries(existing, sampleBook.id);
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe("book-2");
  });
});
