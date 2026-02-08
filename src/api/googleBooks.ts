import type { BookSummary } from "../types/book";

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
