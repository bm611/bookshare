import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useState } from "react";
import { fetchBookDetails } from "../api/googleBooks";
import type { BookDetails, CollectionEntry, Shelf } from "../types/book";
import { SHELVES, SHELF_LABELS } from "../types/book";

type BookDetailPageProps = {
  bookId: string;
  entry?: CollectionEntry;
  onBack: () => void;
  onMove: (id: string, shelf: Shelf) => void;
  onRemove: (id: string) => void;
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
  onRemove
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
          </section>
        </div>
      </section>
    </main>
  );
}
