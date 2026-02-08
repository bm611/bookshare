import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, Loading03Icon } from "@hugeicons/core-free-icons";
import { FormEvent, useEffect, useRef, useState } from "react";

type SearchBarProps = {
  onSearch: (query: string) => Promise<void>;
  loading: boolean;
  autoFocus?: boolean;
};

export default function SearchBar({ onSearch, loading, autoFocus }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      const timer = setTimeout(() => inputRef.current?.focus(), 80);
      return () => clearTimeout(timer);
    }
  }, [autoFocus]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    await onSearch(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <input
        ref={inputRef}
        className="search-input"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by title, author, or keyword..."
        aria-label="Search books"
      />
      <button
        className="search-button"
        type="submit"
        disabled={loading || !query.trim()}
      >
        {loading ? (
          <>
            <HugeiconsIcon icon={Loading03Icon} size={15} className="search-btn-icon spinning" />
            Searching...
          </>
        ) : (
          <>
            <HugeiconsIcon icon={Search01Icon} size={15} className="search-btn-icon" />
            Search
          </>
        )}
      </button>
    </form>
  );
}
