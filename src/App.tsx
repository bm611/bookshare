import { HugeiconsIcon } from "@hugeicons/react";
import {
  LibraryIcon,
  Bookmark01Icon,
  BookOpen01Icon,
  CheckmarkCircle02Icon,
  PlusSignIcon
} from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useState } from "react";
import AddBookModal from "./components/AddBookModal";
import ConfirmDialog from "./components/ConfirmDialog";
import ShelfSection from "./components/ShelfSection";
import BookDetailPage from "./pages/BookDetailPage";
import { useBookCollection } from "./state/useBookCollection";
import { SHELF_LABELS, type Shelf } from "./types/book";
import type { IconSvgElement } from "./types/icon";

const SHELF_ICONS: Record<Shelf, IconSvgElement> = {
  willRead: Bookmark01Icon,
  reading: BookOpen01Icon,
  read: CheckmarkCircle02Icon
};

export default function App() {
  const [isAddBookOpen, setIsAddBookOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<{ id: string; title: string } | null>(null);
  const [path, setPath] = useState(() => window.location.pathname);

  const { entries, entriesByShelf, addBook, moveBook, removeBook, updateProgress, updateRating, updateNotes, updateTags } = useBookCollection();
  const totalBooks = entries.length;

  const selectedBookId = useMemo(() => {
    const prefix = "/books/";
    if (!path.startsWith(prefix)) {
      return null;
    }

    const encodedId = path.slice(prefix.length);
    if (!encodedId) {
      return null;
    }

    try {
      return decodeURIComponent(encodedId);
    } catch {
      return null;
    }
  }, [path]);

  const selectedEntry = useMemo(
    () => (selectedBookId ? entries.find((entry) => entry.id === selectedBookId) : undefined),
    [entries, selectedBookId]
  );

  const collectionShelfById = useMemo(
    () =>
      Object.fromEntries(entries.map((entry) => [entry.id, entry.shelf])) as Record<
        string,
        Shelf
      >,
    [entries]
  );

  const handleRemoveRequest = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (entry) {
      setRemoveTarget({ id, title: entry.title });
    }
  };

  const handleConfirmRemove = () => {
    if (removeTarget) {
      removeBook(removeTarget.id);
      if (selectedBookId === removeTarget.id) {
        window.history.replaceState({}, "", "/");
        setPath("/");
      }
      setRemoveTarget(null);
    }
  };

  const navigateTo = (nextPath: string) => {
    if (nextPath === path) {
      return;
    }

    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenBook = (id: string) => {
    navigateTo(`/books/${encodeURIComponent(id)}`);
  };

  const handleBackHome = () => {
    navigateTo("/");
  };

  const handleDetailMove = (id: string, shelf: Shelf) => {
    moveBook(id, shelf);
  };

  const handleDetailRemove = (id: string) => {
    handleRemoveRequest(id);
  };

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  if (selectedBookId) {
    return (
      <>
        <BookDetailPage
          bookId={selectedBookId}
          entry={selectedEntry}
          onBack={handleBackHome}
          onMove={handleDetailMove}
          onRemove={handleDetailRemove}
          onUpdateProgress={updateProgress}
          onUpdateRating={updateRating}
          onUpdateNotes={updateNotes}
          onUpdateTags={updateTags}
        />
        <ConfirmDialog
          open={removeTarget !== null}
          title="Remove Book"
          message={removeTarget ? `Remove "${removeTarget.title}" from your collection?` : ""}
          confirmLabel="Remove"
          onConfirm={handleConfirmRemove}
          onCancel={() => setRemoveTarget(null)}
        />
      </>
    );
  }

  return (
    <main className="app">
      <header className="hero">
        <p className="eyebrow">Personal Reading Tracker</p>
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
            <HugeiconsIcon icon={PlusSignIcon} size={16} strokeWidth={2.5} />
            Add Book
          </button>
        </div>
        <div className="stats-grid">
          <article className="stat-card">
            <p className="stat-label">
              <HugeiconsIcon className="stat-icon" icon={LibraryIcon} size={16} />
              Total Collection
            </p>
            <strong>{totalBooks}</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">
              <HugeiconsIcon className="stat-icon" icon={Bookmark01Icon} size={16} />
              Will Read
            </p>
            <strong>{entriesByShelf.willRead.length}</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">
              <HugeiconsIcon className="stat-icon" icon={BookOpen01Icon} size={16} />
              Reading
            </p>
            <strong>{entriesByShelf.reading.length}</strong>
          </article>
          <article className="stat-card">
            <p className="stat-label">
              <HugeiconsIcon className="stat-icon" icon={CheckmarkCircle02Icon} size={16} />
              Read
            </p>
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

      <ConfirmDialog
        open={removeTarget !== null}
        title="Remove Book"
        message={removeTarget ? `Remove "${removeTarget.title}" from your collection?` : ""}
        confirmLabel="Remove"
        onConfirm={handleConfirmRemove}
        onCancel={() => setRemoveTarget(null)}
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
            icon={SHELF_ICONS.willRead}
            books={entriesByShelf.willRead}
            emptyText="No books queued yet"
            onMove={moveBook}
            onRemove={handleRemoveRequest}
            onOpen={handleOpenBook}
          />
          <ShelfSection
            title={SHELF_LABELS.reading}
            icon={SHELF_ICONS.reading}
            books={entriesByShelf.reading}
            emptyText="Nothing in progress"
            onMove={moveBook}
            onRemove={handleRemoveRequest}
            onOpen={handleOpenBook}
          />
          <ShelfSection
            title={SHELF_LABELS.read}
            icon={SHELF_ICONS.read}
            books={entriesByShelf.read}
            emptyText="No books finished yet"
            onMove={moveBook}
            onRemove={handleRemoveRequest}
            onOpen={handleOpenBook}
          />
        </div>
      </section>

      <footer className="app-footer">
        Bookshare &middot; Track your reading journey
      </footer>
    </main>
  );
}
