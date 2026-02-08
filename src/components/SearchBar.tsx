import { FormEvent, useState } from "react";

type SearchBarProps = {
  onSearch: (query: string) => Promise<void>;
  loading: boolean;
};

export default function SearchBar({ onSearch, loading }: SearchBarProps) {
  const [query, setQuery] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <input
        className="search-input"
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search books by title, author, keyword"
        aria-label="Search books"
      />
      <button className="search-button" type="submit" disabled={loading}>
        {loading ? "Searching..." : "Search"}
      </button>
    </form>
  );
}
