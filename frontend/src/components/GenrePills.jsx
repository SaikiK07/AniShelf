import { Link } from "react-router-dom";

export default function GenrePills({
  genres = [],
  active = "",
  onSelect,
  asLinks = false,
  limit,
  showAll = true,
}) {
  const visible = limit ? genres.slice(0, limit) : genres;

  return (
    <div className="genre-pills">
      {asLinks ? (
        <>
          {showAll && (
            <Link
              to="/browse"
              className={`genre-pill ${!active ? "is-active" : ""}`}
            >
              All
            </Link>
          )}
          {visible.map((genre) => (
            <Link
              key={genre.name}
              to={`/browse?genre=${encodeURIComponent(genre.name)}`}
              className={`genre-pill ${
                active === genre.name ? "is-active" : ""
              }`}
            >
              {genre.name}
              {genre.count ? <span>{genre.count}</span> : null}
            </Link>
          ))}
        </>
      ) : (
        <>
          {showAll && (
            <button
              type="button"
              className={`genre-pill ${!active ? "is-active" : ""}`}
              onClick={() => onSelect("")}
            >
              All genres
            </button>
          )}
          {visible.map((genre) => (
            <button
              key={genre.name}
              type="button"
              className={`genre-pill ${
                active === genre.name ? "is-active" : ""
              }`}
              onClick={() => onSelect(genre.name)}
            >
              {genre.name}
              {genre.count ? <span>{genre.count}</span> : null}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
