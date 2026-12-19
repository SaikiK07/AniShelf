import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AnimeGrid from "../components/AnimeGrid";
import { SearchIcon } from "../components/Icons";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";

const STATUSES = [
  { value: "", label: "Any status" },
  { value: "airing", label: "Airing" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Upcoming" },
];

const TYPES = ["TV", "Movie", "OVA", "ONA", "Special"];

export default function BrowsePage() {
  useDocumentTitle("Browse anime");
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const status = searchParams.get("status") || "";
  const type = searchParams.get("type") || "";

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (genre) params.set("genre", genre);
    if (status) params.set("status", status);
    if (type) params.set("type", type);
    return params.toString();
  }, [search, genre, status, type]);

  const list = useFetch(`/anime?${query}`, [query]);
  const genres = useFetch("/anime/genres");

  const genreList = genres.data?.results || [];
  const results = list.data?.results || [];

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParam("search", searchInput.trim());
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
    setSearchInput("");
  }

  return (
    <div className="browse-page">
      <section className="page-head">
        <div className="container">
          <h1>Browse anime</h1>
          <p>Search the catalog or narrow it down by genre, status and type.</p>
        </div>
      </section>

      <div className="container section">
        <form className="filters" onSubmit={handleSearch}>
          <label className="field">
            <span>Search</span>
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Title, studio or description"
            />
          </label>

          <label className="field">
            <span>Genre</span>
            <select
              value={genre}
              onChange={(event) => updateParam("genre", event.target.value)}
            >
              <option value="">All genres</option>
              {genreList.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Status</span>
            <select
              value={status}
              onChange={(event) => updateParam("status", event.target.value)}
            >
              {STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Type</span>
            <select
              value={type}
              onChange={(event) => updateParam("type", event.target.value)}
            >
              <option value="">Any type</option>
              {TYPES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <div className="filters__actions">
            <button type="submit" className="btn btn--primary">
              <SearchIcon size={15} />
              Search
            </button>
            <button type="button" className="btn" onClick={clearFilters}>
              Clear
            </button>
          </div>
        </form>

        {!list.loading && !list.error && (
          <p className="results-line">
            <strong>{results.length}</strong>{" "}
            {results.length === 1 ? "result" : "results"}
            {search ? ` for "${search}"` : ""}
          </p>
        )}

        <AnimeGrid
          anime={results}
          loading={list.loading}
          error={list.error}
          onRetry={list.refetch}
          emptyTitle={search ? `No results for "${search}"` : "No anime found"}
          emptyMessage="Try a different search or clear the filters."
          action={
            <button type="button" className="btn" onClick={clearFilters}>
              Clear filters
            </button>
          }
        />
      </div>
    </div>
  );
}
