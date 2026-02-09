import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, StarIcon, PencilEdit01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useState } from "react";
import { fetchBookDetails } from "../api/googleBooks";
import type { BookDetails, CollectionEntry, ReadingProgress, Shelf } from "../types/book";
import { SHELVES, SHELF_LABELS } from "../types/book";

type BookDetailPageProps = {
  bookId: string;
  entry?: CollectionEntry;
  onBack: () => void;
  onMove: (id: string, shelf: Shelf) => void;
  onRemove: (id: string) => void;
  onUpdateProgress: (id: string, progress: ReadingProgress | undefined) => void;
  onUpdateRating: (id: string, rating: number | undefined) => void;
  onUpdateNotes: (id: string, notes: string | undefined) => void;
  onUpdateTags: (id: string, tags: string[] | undefined) => void;
};

function formatRating(averageRating?: number, ratingsCount?: number): string {
  if (typeof averageRating !== "number") {
    return "Not rated";
  }

  if (typeof ratingsCount === "number" && ratingsCount > 0) {
    return `${averageRating.toFixed(1)} (${ratingsCount.toLocaleString()} ratings)`;
  }

  return averageRating.toFixed(1);
}

export default function BookDetailPage({
  bookId,
  entry,
  onBack,
  onMove,
  onRemove,
  onUpdateProgress,
  onUpdateRating,
  onUpdateNotes,
  onUpdateTags
}: BookDetailPageProps) {
  const [details, setDetails] = useState<BookDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchBookDetails(bookId)
      .then((data) => {
        if (!cancelled) {
          setDetails(data);
        }
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(reason instanceof Error ? reason.message : "Could not load book details.");
          setDetails(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bookId]);

  const resolved = useMemo(
    () => ({
      title: details?.title ?? entry?.title ?? "Unknown title",
      authors: details?.authors?.length ? details.authors : entry?.authors ?? [],
      thumbnail: details?.thumbnail ?? entry?.thumbnail,
      publishedDate: details?.publishedDate ?? entry?.publishedDate,
      description: details?.description,
      averageRating: details?.averageRating,
      ratingsCount: details?.ratingsCount,
      pageCount: details?.pageCount,
      categories: details?.categories,
      publisher: details?.publisher,
      language: details?.language,
      previewLink: details?.previewLink
    }),
    [details, entry]
  );

  return (
    <main className="app">
      <section className="book-detail-page">
        <button className="back-button" type="button" onClick={onBack}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} />
          Back to library
        </button>

        <div className="book-detail-grid">
          <article
            className="detail-thumbnail-card"
            style={
              resolved.thumbnail
                ? { backgroundImage: `url(${resolved.thumbnail})` }
                : undefined
            }
          >
            {!resolved.thumbnail ? <div className="detail-thumbnail-fallback">No Cover</div> : null}
            <div className="detail-thumbnail-scrim" />
            <span className="detail-chip">
              {entry ? SHELF_LABELS[entry.shelf] : "Book Detail"}
            </span>
            <div className="detail-thumbnail-content">
              <h1>{resolved.title}</h1>
              <p>{resolved.authors.join(", ") || "Unknown author"}</p>
              <div className="detail-thumbnail-metrics">
                <span>{formatRating(resolved.averageRating, resolved.ratingsCount)}</span>
                <span>{resolved.publishedDate ?? "Date unknown"}</span>
              </div>
            </div>
          </article>

          <section className="panel detail-info-panel">
            <p className="detail-kicker">Library Dossier</p>
            <h2>About this book</h2>
            {loading ? <p className="muted">Loading full metadata...</p> : null}
            {error ? <p className="error">{error}</p> : null}
            <p className="detail-description">
              {resolved.description ?? "No description available for this title."}
            </p>

            <div className="detail-metadata-grid">
              <div>
                <span className="detail-label">Average rating</span>
                <strong>{formatRating(resolved.averageRating, resolved.ratingsCount)}</strong>
              </div>
              <div>
                <span className="detail-label">Pages</span>
                <strong>{resolved.pageCount ?? "Unknown"}</strong>
              </div>
              <div>
                <span className="detail-label">Publisher</span>
                <strong>{resolved.publisher ?? "Unknown"}</strong>
              </div>
              <div>
                <span className="detail-label">Language</span>
                <strong>{resolved.language ?? "Unknown"}</strong>
              </div>
            </div>

            {resolved.categories && resolved.categories.length > 0 ? (
              <div className="detail-categories">
                {resolved.categories.slice(0, 8).map((category) => (
                  <span key={category} className="detail-category-pill">
                    {category}
                  </span>
                ))}
              </div>
            ) : null}

            <div className="row detail-actions">
              {entry ? (
                <select
                  className="shelf-select"
                  value={entry.shelf}
                  aria-label={`Move "${resolved.title}" to shelf`}
                  onChange={(event) => onMove(bookId, event.target.value as Shelf)}
                >
                  {SHELVES.map((shelf) => (
                    <option key={shelf} value={shelf}>
                      {SHELF_LABELS[shelf]}
                    </option>
                  ))}
                </select>
              ) : null}
              {resolved.previewLink ? (
                <a className="ghost-button" href={resolved.previewLink} target="_blank" rel="noreferrer">
                  Preview
                </a>
              ) : null}
              {entry ? (
                <button className="ghost-button" type="button" onClick={() => onRemove(bookId)}>
                  Remove
                </button>
              ) : null}
            </div>

            {entry ? (
              <>
                {/* Progress Section - Only for Reading shelf */}
                {entry.shelf === "reading" && (
                  <section className="detail-section">
                    <h3>
                      <HugeiconsIcon icon={PencilEdit01Icon} size={14} />
                      Reading Progress
                    </h3>
                    <div className="progress-inputs">
                      <div className="input-group">
                        <label>Current Page</label>
                        <input
                          type="number"
                          min="0"
                          value={entry.progress?.currentPage ?? ""}
                          onChange={(e) => {
                            const currentPage = parseInt(e.target.value, 10) || 0;
                            onUpdateProgress(bookId, { currentPage, totalPages: entry.progress?.totalPages ?? resolved.pageCount });
                          }}
                          placeholder="0"
                        />
                      </div>
                      <div className="input-group">
                        <label>Total Pages</label>
                        <input
                          type="number"
                          min="0"
                          value={entry.progress?.totalPages ?? resolved.pageCount ?? ""}
                          onChange={(e) => {
                            const totalPages = parseInt(e.target.value, 10) || undefined;
                            onUpdateProgress(bookId, { currentPage: entry.progress?.currentPage ?? 0, totalPages });
                          }}
                          placeholder="Total"
                        />
                      </div>
                    </div>
                    {entry.progress && entry.progress.totalPages && entry.progress.totalPages > 0 && (
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min(100, (entry.progress.currentPage / entry.progress.totalPages) * 100)}%` }}
                        />
                      </div>
                    )}
                  </section>
                )}

                {/* Rating Section - Only for Read shelf */}
                {entry.shelf === "read" && (
                  <section className="detail-section">
                    <h3>Your Rating</h3>
                    <div className="rating-input">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`star-button ${entry.rating && star <= entry.rating ? "filled" : ""}`}
                          onClick={() => onUpdateRating(bookId, entry.rating === star ? undefined : star)}
                          aria-label={`Rate ${star} stars`}
                        >
                          <HugeiconsIcon icon={StarIcon} size={24} />
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* Tags Section */}
                <section className="detail-section">
                  <h3>Tags</h3>
                  <div className="tags-input">
                    <input
                      type="text"
                      placeholder="Add a tag and press Enter"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const input = e.currentTarget;
                          const tag = input.value.trim();
                          if (tag && !entry.tags?.includes(tag)) {
                            onUpdateTags(bookId, [...(entry.tags ?? []), tag]);
                            input.value = "";
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="tags-list">
                    {entry.tags?.map((tag) => (
                      <span key={tag} className="tag">
                        {tag}
                        <button
                          type="button"
                          onClick={() => onUpdateTags(bookId, entry.tags?.filter((t) => t !== tag))}
                          aria-label={`Remove tag ${tag}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </section>

                {/* Notes Section */}
                <section className="detail-section">
                  <h3>Notes</h3>
                  <textarea
                    className="notes-textarea"
                    placeholder="Add your thoughts, quotes, or annotations..."
                    value={entry.notes ?? ""}
                    onChange={(e) => onUpdateNotes(bookId, e.target.value || undefined)}
                    rows={4}
                  />
                </section>
              </>
            ) : null}
          </section>
        </div>
      </section>
    </main>
  );
}
