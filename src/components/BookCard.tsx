import type { CollectionEntry, Shelf } from "../types/book";
import { SHELVES, SHELF_LABELS } from "../types/book";

type BookCardProps = {
  book: CollectionEntry;
  onMove: (id: string, shelf: Shelf) => void;
  onRemove: (id: string) => void;
};

export default function BookCard({ book, onMove, onRemove }: BookCardProps) {
  return (
    <li className="book-card">
      <div className="book-head">
        {book.thumbnail ? (
          <img src={book.thumbnail} alt={`Cover for ${book.title}`} />
        ) : (
          <div className="book-placeholder">No Cover</div>
        )}
        <div className="book-meta">
          <strong className="book-title">{book.title}</strong>
          <div className="muted">{book.authors.join(", ") || "Unknown author"}</div>
          {book.publishedDate ? (
            <div className="muted">Published: {book.publishedDate}</div>
          ) : null}
        </div>
      </div>
      <div className="row book-actions">
        <select
          className="shelf-select"
          value={book.shelf}
          onChange={(event) => onMove(book.id, event.target.value as Shelf)}
        >
          {SHELVES.map((shelf) => (
            <option key={shelf} value={shelf}>
              {SHELF_LABELS[shelf]}
            </option>
          ))}
        </select>
        <button className="ghost-button" type="button" onClick={() => onRemove(book.id)}>
          Remove
        </button>
      </div>
    </li>
  );
}
