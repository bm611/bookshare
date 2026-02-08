import { describe, expect, it } from "vitest";
import { mapGoogleBookItem } from "../api/googleBooks";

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
