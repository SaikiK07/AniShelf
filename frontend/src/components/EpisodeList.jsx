import { Link } from "react-router-dom";
import { formatDate } from "../utils/format";

export default function EpisodeList({
  episodes = [],
  emptyMessage = "No episodes have been added yet.",
}) {
  if (!episodes.length) {
    return <p className="muted">{emptyMessage}</p>;
  }

  return (
    <ol className="episode-list">
      {episodes.map((episode) => (
        <li key={episode._id} className="episode-row">
          <span className="episode-row__number">{episode.episodeNumber}</span>
          <div className="episode-row__text">
            <Link to={`/watch/${episode._id}`}>{episode.title}</Link>
            <span className="meta">
              {episode.durationMinutes || 24} min
              {episode.airedAt ? ` - ${formatDate(episode.airedAt)}` : ""}
            </span>
          </div>
          <Link to={`/watch/${episode._id}`} className="btn btn--sm">
            Watch
          </Link>
        </li>
      ))}
    </ol>
  );
}
