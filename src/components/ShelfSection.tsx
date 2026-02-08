import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "../types/icon";
import type { CollectionEntry, Shelf } from "../types/book";
import BookCard from "./BookCard";

type ShelfSectionProps = {
  title: string;
  icon: IconSvgElement;
  books: CollectionEntry[];
  emptyText: string;
  onMove: (id: string, shelf: Shelf) => void;
  onRemove: (id: string) => void;
  onOpen: (id: string) => void;
};

export default function ShelfSection({
  title,
  icon,
  books,
  emptyText,
  onMove,
  onRemove,
  onOpen
}: ShelfSectionProps) {
  return (
    <section className="panel shelf-panel">
      <div className="shelf-header">
        <h3>
          <HugeiconsIcon className="shelf-icon" icon={icon} size={20} />
          {title}
        </h3>
        <span className="count-pill">{books.length}</span>
      </div>
      {books.length === 0 ? (
        <div className="shelf-empty">
          <HugeiconsIcon className="shelf-empty-icon" icon={icon} size={28} />
          <p className="muted">{emptyText}</p>
        </div>
      ) : (
        <ul className="book-list">
          {books.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              onMove={onMove}
              onRemove={onRemove}
              onOpen={onOpen}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
