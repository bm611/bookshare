import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, StarIcon } from "@hugeicons/core-free-icons";
import type { CollectionEntry, Shelf } from "../types/book";
import { SHELVES, SHELF_LABELS } from "../types/book";

type BookCardProps = {
  book: CollectionEntry;
  onMove: (id: string, shelf: Shelf) => void;
  onRemove: (id: string) => void;
  onOpen: (id: string) => void;
};

export default function BookCard({ book, onMove, onRemove, onOpen }: BookCardProps) {
  return (
    <li className="book-card">
      <button className="book-preview-button" type="button" onClick={() => onOpen(book.id)}>
        <div className="book-head">
          {book.thumbnail ? (
            <img src={book.thumbnail} alt={`Cover for ${book.title}`} loading="lazy" />
          ) : (
            <div className="book-placeholder" aria-hidden="true">No Cover</div>
          )}
          <div className="book-meta">
            <strong className="book-title">{book.title}</strong>
            <div className="muted book-author">{book.authors.join(", ") || "Unknown author"}</div>
            {book.publishedDate ? (
              <div className="muted book-date">{book.publishedDate}</div>
            ) : null}
            <div className="book-badges">
              {book.shelf === "reading" && book.progress && book.progress.totalPages && book.progress.totalPages > 0 && (
                <span className="book-badge progress">
                  {Math.round((book.progress.currentPage / book.progress.totalPages) * 100)}%
                </span>
              )}
              {book.shelf === "read" && book.rating && (
                <span className="book-badge rating">
                  <HugeiconsIcon icon={StarIcon} size={10} />
                  {book.rating}
                </span>
              )}
              {book.tags && book.tags.length > 0 && (
                <span className="book-badge tags">{book.tags.length} tag{book.tags.length !== 1 ? "s" : ""}</span>
              )}
            </div>
          </div>
        </div>
      </button>
      <div className="row book-actions">
        <select
          className="shelf-select"
          value={book.shelf}
          aria-label={`Move "${book.title}" to shelf`}
          onChange={(event) => onMove(book.id, event.target.value as Shelf)}
        >
          {SHELVES.map((shelf) => (
            <option key={shelf} value={shelf}>
              {SHELF_LABELS[shelf]}
            </option>
          ))}
        </select>
        <button
          className="ghost-button"
          type="button"
          aria-label={`Remove "${book.title}"`}
          onClick={() => onRemove(book.id)}
        >
          <HugeiconsIcon icon={Delete02Icon} size={14} />
          Remove
        </button>
      </div>
    </li>
  );
}
