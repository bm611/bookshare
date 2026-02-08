import type { BookDetails, BookSummary } from "../types/book";

type GoogleBookItem = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    publishedDate?: string;
  };
};

type GoogleBookDetailsResponse = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    publishedDate?: string;
    description?: string;
    averageRating?: number;
    ratingsCount?: number;
    pageCount?: number;
    categories?: string[];
    publisher?: string;
    language?: string;
    previewLink?: string;
  };
};

type GoogleBooksResponse = {
  items?: GoogleBookItem[];
};

type OpenLibraryResponse = {
  docs?: OpenLibraryDoc[];
};

type OpenLibraryDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
};

type OpenLibraryWorkResponse = {
  key?: string;
  title?: string;
  description?: string | { value?: string };
  covers?: number[];
  subjects?: string[];
  created?: {
    value?: string;
  };
};

type OpenLibraryRatingsResponse = {
  summary?: {
    average?: number;
    count?: number;
  };
};

export function mapGoogleBookItem(item: GoogleBookItem): BookSummary | null {
  const id = item.id?.trim();
  const title = item.volumeInfo?.title?.trim();

  if (!id || !title) {
    return null;
  }

  return {
    id,
    title,
    authors: item.volumeInfo?.authors ?? [],
    thumbnail:
      item.volumeInfo?.imageLinks?.thumbnail ??
      item.volumeInfo?.imageLinks?.smallThumbnail,
    publishedDate: item.volumeInfo?.publishedDate
  };
}

export function mapGoogleBookDetailsItem(item: GoogleBookDetailsResponse): BookDetails | null {
  const id = item.id?.trim();
  const title = item.volumeInfo?.title?.trim();

  if (!id || !title) {
    return null;
  }

  return {
    id,
    title,
    authors: item.volumeInfo?.authors ?? [],
    thumbnail:
      item.volumeInfo?.imageLinks?.thumbnail ??
      item.volumeInfo?.imageLinks?.smallThumbnail,
    publishedDate: item.volumeInfo?.publishedDate,
    description: item.volumeInfo?.description,
    averageRating: item.volumeInfo?.averageRating,
    ratingsCount: item.volumeInfo?.ratingsCount,
    pageCount: item.volumeInfo?.pageCount,
    categories: item.volumeInfo?.categories,
    publisher: item.volumeInfo?.publisher,
    language: item.volumeInfo?.language,
    previewLink: item.volumeInfo?.previewLink
  };
}

function mapOpenLibraryItem(item: OpenLibraryDoc): BookSummary | null {
  const id = item.key?.trim();
  const title = item.title?.trim();

  if (!id || !title) {
    return null;
  }

  return {
    id,
    title,
    authors: item.author_name ?? [],
    thumbnail: item.cover_i
      ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
      : undefined,
    publishedDate: item.first_publish_year
      ? String(item.first_publish_year)
      : undefined
  };
}

function parseOpenLibraryDescription(value: OpenLibraryWorkResponse["description"]): string | undefined {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value === "object" && typeof value.value === "string") {
    return value.value;
  }

  return undefined;
}

export function mapOpenLibraryWorkDetails(
  work: OpenLibraryWorkResponse,
  ratings?: OpenLibraryRatingsResponse
): BookDetails | null {
  const id = work.key?.trim();
  const title = work.title?.trim();

  if (!id || !title) {
    return null;
  }

  const publishedDate = work.created?.value?.split("T")[0];

  return {
    id,
    title,
    authors: [],
    thumbnail:
      Array.isArray(work.covers) && work.covers.length > 0
        ? `https://covers.openlibrary.org/b/id/${work.covers[0]}-L.jpg`
        : undefined,
    publishedDate,
    description: parseOpenLibraryDescription(work.description),
    averageRating: ratings?.summary?.average,
    ratingsCount: ratings?.summary?.count,
    categories: work.subjects
  };
}

async function searchGoogleBooks(normalizedQuery: string): Promise<BookSummary[]> {
  const params = new URLSearchParams({
    q: normalizedQuery,
    maxResults: "20"
  });

  const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set("key", apiKey);
  }

  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(
      `Google Books request failed (${response.status}). ` +
        "If this persists, set VITE_GOOGLE_BOOKS_API_KEY in .env.local."
    );
  }

  const payload = (await response.json()) as GoogleBooksResponse;
  const items = payload.items ?? [];

  return items
    .map(mapGoogleBookItem)
    .filter((book): book is BookSummary => book !== null);
}

async function searchOpenLibrary(normalizedQuery: string): Promise<BookSummary[]> {
  const params = new URLSearchParams({
    q: normalizedQuery,
    limit: "20"
  });
  const response = await fetch(
    `https://openlibrary.org/search.json?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Open Library request failed (${response.status})`);
  }

  const payload = (await response.json()) as OpenLibraryResponse;
  const docs = payload.docs ?? [];

  return docs
    .map(mapOpenLibraryItem)
    .filter((book): book is BookSummary => book !== null);
}

export async function searchBooks(query: string): Promise<BookSummary[]> {
  const normalized = query.trim();
  if (!normalized) {
    return [];
  }

  try {
    return await searchGoogleBooks(normalized);
  } catch (googleError) {
    try {
      return await searchOpenLibrary(normalized);
    } catch (fallbackError) {
      const googleMessage =
        googleError instanceof Error ? googleError.message : "Unknown Google Books error";
      const fallbackMessage =
        fallbackError instanceof Error
          ? fallbackError.message
          : "Unknown Open Library error";

      throw new Error(
        `Search failed. Google: ${googleMessage}. Fallback: ${fallbackMessage}.`
      );
    }
  }
}

async function fetchGoogleBookDetails(id: string): Promise<BookDetails | null> {
  const params = new URLSearchParams();
  const apiKey = import.meta.env.VITE_GOOGLE_BOOKS_API_KEY;
  if (apiKey) {
    params.set("key", apiKey);
  }

  const requestPath = params.size > 0 ? `${id}?${params.toString()}` : id;
  const response = await fetch(
    `https://www.googleapis.com/books/v1/volumes/${requestPath}`
  );

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as GoogleBookDetailsResponse;
  return mapGoogleBookDetailsItem(payload);
}

async function fetchOpenLibraryDetails(id: string): Promise<BookDetails | null> {
  const [workResponse, ratingsResponse] = await Promise.all([
    fetch(`https://openlibrary.org${id}.json`),
    fetch(`https://openlibrary.org${id}/ratings.json`)
  ]);

  if (!workResponse.ok) {
    return null;
  }

  const workPayload = (await workResponse.json()) as OpenLibraryWorkResponse;
  const ratingsPayload = ratingsResponse.ok
    ? ((await ratingsResponse.json()) as OpenLibraryRatingsResponse)
    : undefined;

  return mapOpenLibraryWorkDetails(workPayload, ratingsPayload);
}

export async function fetchBookDetails(bookId: string): Promise<BookDetails | null> {
  const normalized = bookId.trim();
  if (!normalized) {
    return null;
  }

  if (normalized.startsWith("/works/")) {
    return fetchOpenLibraryDetails(normalized);
  }

  return fetchGoogleBookDetails(normalized);
}
