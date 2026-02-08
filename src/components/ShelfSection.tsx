import type { CollectionEntry, Shelf } from "../types/book";
import BookCard from "./BookCard";

type ShelfSectionProps = {
  title: string;
  books: CollectionEntry[];
  emptyText: string;
  onMove: (id: string, shelf: Shelf) => void;
  onRemove: (id: string) => void;
};

export default function ShelfSection({
  title,
  books,
  emptyText,
  onMove,
  onRemove
}: ShelfSectionProps) {
  return (
    <section className="panel shelf-panel">
      <div className="shelf-header">
        <h3>{title}</h3>
        <span className="count-pill">{books.length}</span>
      </div>
      {books.length === 0 ? (
        <p className="muted shelf-empty">{emptyText}</p>
      ) : (
        <ul className="book-list">
          {books.map((book) => (
            <BookCard key={book.id} book={book} onMove={onMove} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}
