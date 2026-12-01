import { Link } from "react-router-dom";
import { Bookmark, BookmarkCheck, Play, Star } from "lucide-react";
import Poster from "./Poster";
import useWatchlist from "../hooks/useWatchlist";

export default function AnimeCard({ anime, index = 0 }) {
  const { toggle, isSaved, busyId } = useWatchlist();
  const saved = isSaved(anime._id);
  const busy = busyId === String(anime._id);

  return (
    <article className="anime-card" style={{ "--card-index": index }}>
      <div className="anime-card__poster-wrap">
        <Link
          to={`/anime/${anime.slug}`}
          className="anime-card__poster-link"
          aria-label={`View ${anime.title}`}
        >
          <Poster
            src={anime.posterUrl}
            title={anime.title}
            className="anime-card__poster"
          />
        </Link>

        {anime.rating > 0 && (
          <span className="badge badge--rating anime-card__rating">
            <Star size={11} fill="currentColor" /> {anime.rating.toFixed(1)}
          </span>
        )}

        <button
          type="button"
          className={`anime-card__save ${saved ? "is-saved" : ""}`}
          onClick={() => toggle(anime)}
          disabled={busy}
          aria-label={saved ? "Remove from My List" : "Add to My List"}
          title={saved ? "Remove from My List" : "Add to My List"}
        >
          {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
        </button>
      </div>

      <div className="anime-card__body">
        <Link to={`/anime/${anime.slug}`} className="anime-card__title">
          {anime.title}
        </Link>
        <div className="anime-card__meta">
          <span>{anime.releaseYear || "TBA"}</span>
          <span className="dot" />
          <span>{anime.type}</span>
          <span className="dot" />
          <span>{anime.totalEpisodes || 0} EP</span>
        </div>
        <div className="anime-card__genres">
          {(anime.genres || []).slice(0, 3).map((genre) => (
            <span key={genre}>{genre}</span>
          ))}
        </div>
      </div>
    </article>
  );
}
