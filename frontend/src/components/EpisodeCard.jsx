import { Link } from "react-router-dom";
import { Play, Star } from "lucide-react";
import Poster from "./Poster";
import { formatViews, timeAgo } from "../utils/format";

export default function EpisodeCard({ episode }) {
  const anime = episode.anime;
  if (!anime) return null;

  return (
    <article className="episode-card">
      <Link
        to={`/watch/${episode._id}`}
        className="episode-card__thumb-wrap"
        aria-label={`Watch ${anime.title} episode ${episode.episodeNumber}`}
      >
        <Poster
          src={episode.thumbnailUrl || anime.bannerUrl || anime.posterUrl}
          title={anime.title}
          className="episode-card__thumb"
        />
        <span className="episode-card__shade" aria-hidden="true" />
        <span className="badge badge--episode">
          EP {episode.episodeNumber}
        </span>
        <span className="episode-card__play" aria-hidden="true">
          <Play size={18} fill="currentColor" />
        </span>
      </Link>

      <div className="episode-card__body">
        <Link to={`/anime/${anime.slug}`} className="episode-card__anime">
          {anime.title}
        </Link>
        <Link to={`/watch/${episode._id}`} className="episode-card__title">
          {episode.title}
        </Link>
        <div className="episode-card__meta">
          <span>{timeAgo(episode.airedAt || episode.createdAt)}</span>
          <span className="dot" />
          <span>{formatViews(episode.views)} views</span>
          {anime.rating > 0 && (
            <>
              <span className="dot" />
              <span className="episode-card__rating">
                <Star size={10} fill="currentColor" /> {anime.rating.toFixed(1)}
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
