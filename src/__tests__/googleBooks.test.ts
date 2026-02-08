import { describe, expect, it } from "vitest";
import {
  mapGoogleBookDetailsItem,
  mapGoogleBookItem,
  mapOpenLibraryWorkDetails
} from "../api/googleBooks";

describe("mapGoogleBookItem", () => {
  it("maps fields when present", () => {
    const mapped = mapGoogleBookItem({
      id: "id-1",
      volumeInfo: {
        title: "Title",
        authors: ["Author"],
        imageLinks: { thumbnail: "https://img" },
        publishedDate: "2024"
      }
    });

    expect(mapped).toEqual({
      id: "id-1",
      title: "Title",
      authors: ["Author"],
      thumbnail: "https://img",
      publishedDate: "2024"
    });
  });

  it("falls back safely when optional fields are missing", () => {
    const mapped = mapGoogleBookItem({
      id: "id-2",
      volumeInfo: {
        title: "No Optional"
      }
    });

    expect(mapped).toEqual({
      id: "id-2",
      title: "No Optional",
      authors: [],
      thumbnail: undefined,
      publishedDate: undefined
    });
  });

  it("returns null when required fields are missing", () => {
    expect(mapGoogleBookItem({ id: "x", volumeInfo: {} })).toBeNull();
    expect(mapGoogleBookItem({ volumeInfo: { title: "x" } })).toBeNull();
  });
});

describe("mapGoogleBookDetailsItem", () => {
  it("maps extended metadata when present", () => {
    const mapped = mapGoogleBookDetailsItem({
      id: "g-1",
      volumeInfo: {
        title: "Detailed",
        authors: ["Author A"],
        description: "A short summary",
        averageRating: 4.2,
        ratingsCount: 120,
        pageCount: 312,
        categories: ["Fantasy"],
        publisher: "Pub",
        language: "en",
        previewLink: "https://example.com"
      }
    });

    expect(mapped).toEqual({
      id: "g-1",
      title: "Detailed",
      authors: ["Author A"],
      thumbnail: undefined,
      publishedDate: undefined,
      description: "A short summary",
      averageRating: 4.2,
      ratingsCount: 120,
      pageCount: 312,
      categories: ["Fantasy"],
      publisher: "Pub",
      language: "en",
      previewLink: "https://example.com"
    });
  });
});

describe("mapOpenLibraryWorkDetails", () => {
  it("maps open library detail payload and ratings", () => {
    const mapped = mapOpenLibraryWorkDetails(
      {
        key: "/works/OL1W",
        title: "Open Work",
        description: { value: "Open description" },
        covers: [99],
        subjects: ["Fiction", "Adventure"],
        created: { value: "2020-01-01T00:00:00.000000" }
      },
      {
        summary: {
          average: 3.8,
          count: 20
        }
      }
    );

    expect(mapped).toEqual({
      id: "/works/OL1W",
      title: "Open Work",
      authors: [],
      thumbnail: "https://covers.openlibrary.org/b/id/99-L.jpg",
      publishedDate: "2020-01-01",
      description: "Open description",
      averageRating: 3.8,
      ratingsCount: 20,
      categories: ["Fiction", "Adventure"]
    });
  });
});
