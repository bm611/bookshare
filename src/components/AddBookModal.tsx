import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Search01Icon, Sad01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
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
  const modalRef = useRef<HTMLElement>(null);

  const resetModalState = () => {
    setResults([]);
    setSearchError(null);
    setSearched(false);
    setLoading(false);
  };

  useEffect(() => {
    if (!open) return;

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        resetModalState();
        onClose();
      }
    };

    const onTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || !modalRef.current) return;

      const focusable = modalRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";

    window.addEventListener("keydown", onEscape);
    window.addEventListener("keydown", onTab);
    return () => {
      window.removeEventListener("keydown", onEscape);
      window.removeEventListener("keydown", onTab);
      document.body.style.overflow = "";
    };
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

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <section
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-book-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-top">
          <div className="modal-header">
            <div>
              <p className="eyebrow">Search Library</p>
              <h2 id="add-book-title">Add Book</h2>
            </div>
            <button
              className="close-button"
              type="button"
              aria-label="Close dialog"
              onClick={handleClose}
            >
              <HugeiconsIcon icon={Cancel01Icon} size={18} />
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

          <SearchBar onSearch={handleSearch} loading={loading} autoFocus={open} />
          {searchError ? <p className="error">{searchError}</p> : null}
        </div>

        <div className="modal-scroll">
          {loading ? (
            <div className="loading-area">
              <div className="spinner" />
              <p className="muted">Searching books...</p>
            </div>
          ) : !searched ? (
            <div className="search-hint">
              <HugeiconsIcon icon={Search01Icon} size={24} color="var(--muted)" />
              <p className="muted">Type a title, author, or keyword to search.</p>
            </div>
          ) : results.length === 0 && !searchError ? (
            <div className="search-hint">
              <HugeiconsIcon icon={Sad01Icon} size={24} color="var(--muted)" />
              <p className="muted">No books found. Try a different search.</p>
            </div>
          ) : null}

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
                          <img src={book.thumbnail} alt={`Cover for ${book.title}`} loading="lazy" />
                        ) : (
                          <div className="book-placeholder" aria-hidden="true">No Cover</div>
                        )}
                        <div className="book-meta">
                          <strong className="book-title">{book.title}</strong>
                          <div className="muted book-author">
                            {book.authors.join(", ") || "Unknown author"}
                          </div>
                          {book.publishedDate ? (
                            <div className="muted book-date">{book.publishedDate}</div>
                          ) : null}
                          {existingShelf ? (
                            <span className="search-result-badge">
                              Already in {SHELF_LABELS[existingShelf]}
                            </span>
                          ) : (
                            <p className="muted search-result-action">
                              Click to add to {SHELF_LABELS[targetShelf]}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>
      </section>
    </div>
  );
}
