export type Shelf = "willRead" | "reading" | "read";

export type BookSummary = {
  id: string;
  title: string;
  authors: string[];
  thumbnail?: string;
  publishedDate?: string;
};

export type BookDetails = BookSummary & {
  description?: string;
  averageRating?: number;
  ratingsCount?: number;
  pageCount?: number;
  categories?: string[];
  publisher?: string;
  language?: string;
  previewLink?: string;
};

export type CollectionEntry = BookSummary & {
  shelf: Shelf;
  addedAt: string;
  progress?: ReadingProgress;
  rating?: number; // 1-5 stars
  notes?: string;
  tags?: string[];
};

export type ReadingProgress = {
  currentPage: number;
  totalPages?: number;
};

export const SHELF_LABELS: Record<Shelf, string> = {
  willRead: "Will Read",
  reading: "Reading",
  read: "Read"
};

export const SHELVES: Shelf[] = ["willRead", "reading", "read"];
