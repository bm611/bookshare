import { beforeEach, describe, expect, it } from "vitest";
import {
  COLLECTION_STORAGE_KEY,
  loadCollection,
  saveCollection
} from "../storage/collectionStorage";
import type { CollectionEntry } from "../types/book";

function createLocalStorageMock() {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
}

describe("collectionStorage", () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, "localStorage", {
      value: createLocalStorageMock(),
      configurable: true
    });
  });

  it("saves and loads a valid collection", () => {
    const entries: CollectionEntry[] = [
      {
        id: "abc",
        title: "The Book",
        authors: ["Author A"],
        shelf: "willRead",
        addedAt: "2026-01-01T00:00:00.000Z"
      }
    ];

    saveCollection(entries);

    expect(loadCollection()).toEqual(entries);
  });

  it("returns an empty array when storage is empty", () => {
    expect(loadCollection()).toEqual([]);
  });

  it("returns an empty array when storage is malformed", () => {
    globalThis.localStorage.setItem(COLLECTION_STORAGE_KEY, "not-json");
    expect(loadCollection()).toEqual([]);
  });
});
