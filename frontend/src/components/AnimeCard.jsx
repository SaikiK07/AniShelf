import { Link } from "react-router-dom";
import Poster from "./Poster";
import { BookmarkIcon, StarIcon } from "./Icons";
import useWatchlist from "../hooks/useWatchlist";
import { statusLabel } from "../utils/format";

export default function AnimeCard({ anime }) {
  const { toggle, isSaved, busyId } = useWatchlist();
  const saved = isSaved(anime._id);
  const busy = busyId === String(anime._id);
  const genres = (anime.genres || []).slice(0, 2).join(", ");

  return (
    <article className="anime-card">
      <Link to={`/anime/${anime.slug}`} className="anime-card__poster-link">
        <Poster
          src={anime.posterUrl}
          title={anime.title}
          className="anime-card__poster"
        />
        {anime.rating > 0 && (
          <span className="anime-card__rating">
            <StarIcon size={12} />
            {anime.rating.toFixed(1)}
          </span>
        )}
      </Link>

      <div className="anime-card__body">
        <h3>
          <Link to={`/anime/${anime.slug}`}>{anime.title}</Link>
        </h3>
        <p className="meta">
          {[anime.releaseYear, anime.type, statusLabel(anime.status)]
            .filter(Boolean)
            .join(" - ")}
        </p>
        {genres && <p className="anime-card__genres">{genres}</p>}
        <button
          type="button"
          className="btn btn--sm"
          onClick={() => toggle(anime)}
          disabled={busy}
        >
          <BookmarkIcon size={14} filled={saved} />
          {saved ? "In your list" : "Add to list"}
        </button>
      </div>
    </article>
  );
}
