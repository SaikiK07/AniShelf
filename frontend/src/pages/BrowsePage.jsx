import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import AnimeGrid from "../components/AnimeGrid";
import GenrePills from "../components/GenrePills";
import Pagination from "../components/Pagination";
import useFetch from "../hooks/useFetch";
import useDocumentTitle from "../hooks/useDocumentTitle";

const SORTS = [
  { value: "latest", label: "Recently added" },
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Highest rated" },
  { value: "year", label: "Newest release" },
  { value: "title", label: "Title A–Z" },
];

const STATUSES = [
  { value: "", label: "Any status" },
  { value: "airing", label: "Airing" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Upcoming" },
];

const TYPES = [
  { value: "", label: "Any type" },
  { value: "TV", label: "TV series" },
  { value: "Movie", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "Special", label: "Special" },
];

const YEARS = Array.from({ length: 12 }, (_, index) => 2026 - index);

export default function BrowsePage() {
  useDocumentTitle("Browse anime");
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const status = searchParams.get("status") || "";
  const type = searchParams.get("type") || "";
  const year = searchParams.get("year") || "";
  const sort = searchParams.get("sort") || "latest";
  const page = Math.max(Number(searchParams.get("page")) || 1, 1);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (genre) params.set("genre", genre);
    if (status) params.set("status", status);
    if (type) params.set("type", type);
    if (year) params.set("year", year);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "24");
    return params.toString();
  }, [search, genre, status, type, year, sort, page]);

  const list = useFetch(`/anime?${query}`, [query]);
  const genres = useFetch("/anime/genres");

  const activeFilters = [
    search && { key: "search", label: `Search: ${search}` },
    genre && { key: "genre", label: genre },
    status && { key: "status", label: STATUSES.find((item) => item.value === status)?.label || status },
    type && { key: "type", label: TYPES.find((item) => item.value === type)?.label || type },
    year && { key: "year", label: year },
  ].filter(Boolean);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setSearchParams(next, { replace: true });
  }

  function handleSearch(event) {
    event.preventDefault();
    updateParam("search", searchInput.trim());
  }

  function clearAll() {
    setSearchParams({}, { replace: true });
    setSearchInput("");
  }

  const results = list.data?.results || [];
  const total = list.data?.total || 0;
  const totalPages = list.data?.totalPages || 1;

  return (
    <div className="browse-page">
      <section className="page-head">
        <div className="container page-head__inner">
          <div>
            <span className="eyebrow">
              <SlidersHorizontal size={14} /> Catalog
            </span>
            <h1>Browse anime</h1>
            <p>
              Search the shelf, filter by genre, status or type, and find your
              next favorite story.
            </p>
          </div>
        </div>
      </section>

      <div className="container browse-layout">
        <aside className={`browse-filters ${filtersOpen ? "is-open" : ""}`}>
          <div className="browse-filters__head">
            <h2>
              <Filter size={17} /> Filters
            </h2>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={clearAll}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <form className="filter-search" onSubmit={handleSearch}>
            <Search size={16} />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search title, studio…"
              aria-label="Search anime"
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Go
            </button>
          </form>

          <div className="filter-group">
            <span className="filter-group__label">Genre</span>
            <GenrePills
              genres={genres.data?.results || []}
              active={genre}
              onSelect={(value) => updateParam("genre", value)}
              showAll
            />
          </div>

          <div className="filter-group">
            <span className="filter-group__label">Status</span>
            <div className="filter-selects">
              <select
                value={status}
                onChange={(event) => updateParam("status", event.target.value)}
                aria-label="Filter by status"
              >
                {STATUSES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group__label">Type</span>
            <div className="filter-selects">
              <select
                value={type}
                onChange={(event) => updateParam("type", event.target.value)}
                aria-label="Filter by type"
              >
                {TYPES.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-group__label">Release year</span>
            <div className="filter-selects">
              <select
                value={year}
                onChange={(event) => updateParam("year", event.target.value)}
                aria-label="Filter by year"
              >
                <option value="">Any year</option>
                {YEARS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        <section className="browse-results">
          <div className="browse-toolbar">
            <div className="browse-toolbar__count">
              <strong>{total}</strong>{" "}
              {total === 1 ? "title" : "titles"}
              {search && (
                <span>
                  {" "}
                  for <em>“{search}”</em>
                </span>
              )}
            </div>

            <div className="browse-toolbar__actions">
              <button
                type="button"
                className="btn btn--outline btn--sm browse-filter-toggle"
                onClick={() => setFiltersOpen((current) => !current)}
              >
                <Filter size={14} />
                {filtersOpen ? "Hide filters" : "Filters"}
              </button>

              <label className="sort-select">
                <span>Sort</span>
                <select
                  value={sort}
                  onChange={(event) => updateParam("sort", event.target.value)}
                >
                  {SORTS.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters">
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  className="active-filter"
                  onClick={() => updateParam(filter.key, "")}
                >
                  {filter.label} <X size={13} />
                </button>
              ))}
              <button
                type="button"
                className="active-filters__clear"
                onClick={clearAll}
              >
                Clear all
              </button>
            </div>
          )}

          <AnimeGrid
            anime={results}
            loading={list.loading}
            error={list.error}
            onRetry={list.refetch}
            skeletonCount={12}
            emptyTitle={search ? `No results for “${search}”` : "No anime found"}
            emptyMessage="Try removing a filter, searching a different title, or browsing another genre."
            action={
              <button type="button" className="btn btn--outline" onClick={clearAll}>
                <RotateCcw size={15} /> Clear filters
              </button>
            }
          />

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(nextPage) => {
              updateParam("page", String(nextPage));
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </section>
      </div>
    </div>
  );
}
