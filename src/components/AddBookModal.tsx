import { useEffect, useState } from "react";
import { searchBooks } from "../api/googleBooks";
import type { BookSummary, Shelf } from "../types/book";
import { SHELVES, SHELF_LABELS } from "../types/book";
import SearchBar from "./SearchBar";

type AddBookModalProps = {
  open: boolean;
  onClose: () => void;
  onAdd: (book: BookSummary, shelf: Shelf) => void;
  collectionShelfById: Record<string, Shelf>;
};

export default function AddBookModal({
  open,
  onClose,
  onAdd,
  collectionShelfById
}: AddBookModalProps) {
  const [results, setResults] = useState<BookSummary[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [targetShelf, setTargetShelf] = useState<Shelf>("willRead");

  const resetModalState = () => {
    setResults([]);
    setSearchError(null);
    setSearched(false);
    setLoading(false);
  };

  useEffect(() => {
    if (!open) {
      return;
    }

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        resetModalState();
        onClose();
      }
    };

    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [open, onClose]);

  const handleClose = () => {
    resetModalState();
    onClose();
  };

  const handleSearch = async (query: string) => {
    setSearchError(null);
    setSearched(true);
    setLoading(true);

    try {
      const books = await searchBooks(query);
      setResults(books);
    } catch (error) {
      setResults([]);
      setSearchError(
        error instanceof Error
          ? error.message
          : "Could not fetch books. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (book: BookSummary) => {
    onAdd(book, targetShelf);
    handleClose();
  };

  if (!open) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-book-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <p className="eyebrow">Search Library</p>
            <h2 id="add-book-title">Add Book</h2>
          </div>
          <button className="ghost-button" type="button" onClick={handleClose}>
            Close
          </button>
        </div>

        <div className="row modal-controls">
          <label htmlFor="target-shelf">Add to:</label>
          <select
            className="shelf-select"
            id="target-shelf"
            value={targetShelf}
            onChange={(event) => setTargetShelf(event.target.value as Shelf)}
          >
            {SHELVES.map((shelf) => (
              <option key={shelf} value={shelf}>
                {SHELF_LABELS[shelf]}
              </option>
            ))}
          </select>
        </div>

        <SearchBar onSearch={handleSearch} loading={loading} />
        {searchError ? <p className="error">{searchError}</p> : null}

        {!searched ? <p className="muted">Type a title, author, or keyword.</p> : null}
        {searched && results.length === 0 ? <p className="muted">No books found.</p> : null}

        {results.length > 0 ? (
          <ul className="book-list">
            {results.map((book) => {
              const existingShelf = collectionShelfById[book.id];

              return (
                <li key={book.id}>
                  <button
                    type="button"
                    className="search-result-button"
                    onClick={() => handleAdd(book)}
                  >
                    <div className="book-head">
                      {book.thumbnail ? (
                        <img src={book.thumbnail} alt={`Cover for ${book.title}`} />
                      ) : (
                        <div className="book-placeholder">No Cover</div>
                      )}
                      <div>
                        <strong>{book.title}</strong>
                        <div className="muted">
                          {book.authors.join(", ") || "Unknown author"}
                        </div>
                        {book.publishedDate ? (
                          <div className="muted">Published: {book.publishedDate}</div>
                        ) : null}
                        {existingShelf ? (
                          <div className="muted">
                            In {SHELF_LABELS[existingShelf]} now. Click to move to{" "}
                            {SHELF_LABELS[targetShelf]}.
                          </div>
                        ) : (
                          <div className="muted">
                            Click to add to {SHELF_LABELS[targetShelf]}.
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>
    </div>
  );
}
