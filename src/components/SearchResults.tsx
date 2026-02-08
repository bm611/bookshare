import { useState } from "react";
import type { BookSummary, Shelf } from "../types/book";
import { SHELVES, SHELF_LABELS } from "../types/book";

type SearchResultsProps = {
  results: BookSummary[];
  searched: boolean;
  onAdd: (book: BookSummary, shelf: Shelf) => void;
  collectionShelfById: Record<string, Shelf>;
};

export default function SearchResults({
  results,
  searched,
  onAdd,
  collectionShelfById
}: SearchResultsProps) {
  const [selectedShelfById, setSelectedShelfById] = useState<Record<string, Shelf>>(
    {}
  );

  if (!searched) {
    return <p className="muted">Search to find books and add them to a shelf.</p>;
  }

  if (results.length === 0) {
    return <p className="muted">No books found.</p>;
  }

  return (
    <ul className="book-list">
      {results.map((book) => {
        const selectedShelf = selectedShelfById[book.id] ?? "willRead";
        const existingShelf = collectionShelfById[book.id];

        return (
          <li key={book.id} className="book-card">
            <div className="book-head">
              {book.thumbnail ? (
                <img src={book.thumbnail} alt={`Cover for ${book.title}`} />
              ) : (
                <div />
              )}
              <div>
                <strong>{book.title}</strong>
                <div className="muted">{book.authors.join(", ") || "Unknown author"}</div>
                {book.publishedDate ? (
                  <div className="muted">Published: {book.publishedDate}</div>
                ) : null}
                {existingShelf ? (
                  <div className="muted">Already in: {SHELF_LABELS[existingShelf]}</div>
                ) : null}
              </div>
            </div>
            <div className="row">
              <select
                value={selectedShelf}
                onChange={(event) =>
                  setSelectedShelfById((current) => ({
                    ...current,
                    [book.id]: event.target.value as Shelf
                  }))
                }
              >
                {SHELVES.map((shelf) => (
                  <option key={shelf} value={shelf}>
                    {SHELF_LABELS[shelf]}
                  </option>
                ))}
              </select>
              <button onClick={() => onAdd(book, selectedShelf)} type="button">
                {existingShelf ? "Move to Shelf" : "Add"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
