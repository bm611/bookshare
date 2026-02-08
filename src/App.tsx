import { useMemo, useState } from "react";
import AddBookModal from "./components/AddBookModal";
import ShelfSection from "./components/ShelfSection";
import { useBookCollection } from "./state/useBookCollection";
import { SHELF_LABELS, type Shelf } from "./types/book";

export default function App() {
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);

  const { entries, entriesByShelf, addBook, moveBook, removeBook } = useBookCollection();
  const totalBooks = entries.length;

  const collectionShelfById = useMemo(
    () =>
      Object.fromEntries(entries.map((entry) => [entry.id, entry.shelf])) as Record<
        string,
        Shelf
      >,
    [entries]
  );

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">Luxury Reading System</p>
        <div className="title-row">
          <div>
            <h1>Bookshare Library</h1>
            <p className="hero-copy">
              Organize every title across your reading pipeline with a clean, premium
              workspace.
            </p>
          </div>
          <button
            className="cta-button"
            type="button"
            onClick={() => setIsAddBookOpen(true)}
          >
            Add Book
          </button>
        </div>
        <div className="stats-grid">
          <article className="stat-card">
            <p>Total Collection</p>
            <strong>{totalBooks}</strong>
          </article>
          <article className="stat-card">
            <p>Will Read</p>
            <strong>{entriesByShelf.willRead.length}</strong>
          </article>
          <article className="stat-card">
            <p>Reading</p>
            <strong>{entriesByShelf.reading.length}</strong>
          </article>
          <article className="stat-card">
            <p>Read</p>
            <strong>{entriesByShelf.read.length}</strong>
          </article>
        </div>
      </header>

      <AddBookModal
        open={isAddBookOpen}
        onClose={() => setIsAddBookOpen(false)}
        onAdd={addBook}
        collectionShelfById={collectionShelfById}
      />

      <section className="shelf-zone">
        <div className="section-head">
          <h2>Your Curated Shelves</h2>
          <p className="muted">
            Move books between stages as your reading journey evolves.
          </p>
        </div>
        <div className="shelves">
          <ShelfSection
            title={SHELF_LABELS.willRead}
            books={entriesByShelf.willRead}
            emptyText="No books in Will Read yet."
            onMove={moveBook}
            onRemove={removeBook}
          />
          <ShelfSection
            title={SHELF_LABELS.reading}
            books={entriesByShelf.reading}
            emptyText="No books in Reading yet."
            onMove={moveBook}
            onRemove={removeBook}
          />
          <ShelfSection
            title={SHELF_LABELS.read}
            books={entriesByShelf.read}
            emptyText="No books in Read yet."
            onMove={moveBook}
            onRemove={removeBook}
          />
        </div>
      </section>
    </main>
  );
}
