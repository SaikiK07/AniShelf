import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownUp,
  CheckCircle2,
  Clock3,
  Film,
  Play,
} from "lucide-react";
import Poster from "./Poster";
import { EmptyState } from "./States";
import { formatDate } from "../utils/format";

export default function EpisodeList({
  episodes = [],
  watchedEpisodeIds = [],
  emptyMessage = "Episodes for this title have not been added yet.",
}) {
  const seasons = useMemo(
    () => [...new Set(episodes.map((episode) => episode.season || 1))].sort((a, b) => a - b),
    [episodes]
  );
  const [season, setSeason] = useState(seasons[0] || 1);
  const [order, setOrder] = useState("asc");
  const watched = useMemo(
    () => new Set(watchedEpisodeIds.map(String)),
    [watchedEpisodeIds]
  );

  useEffect(() => {
    if (!seasons.includes(season)) {
      setSeason(seasons[0] || 1);
    }
  }, [seasons, season]);

  const visible = useMemo(() => {
    const list = episodes.filter((episode) => (episode.season || 1) === season);
    return [...list].sort((a, b) =>
      order === "asc"
        ? a.episodeNumber - b.episodeNumber
        : b.episodeNumber - a.episodeNumber
    );
  }, [episodes, season, order]);

  if (!episodes.length) {
    return (
      <EmptyState
        icon="play"
        title="No episodes yet"
        message={emptyMessage}
      />
    );
  }

  return (
    <div className="episode-list">
      <div className="episode-list__toolbar">
        <div className="episode-list__seasons">
          {seasons.map((seasonNumber) => (
            <button
              key={seasonNumber}
              type="button"
              className={`season-chip ${season === seasonNumber ? "is-active" : ""}`}
              onClick={() => setSeason(seasonNumber)}
            >
              Season {seasonNumber}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setOrder((current) => (current === "asc" ? "desc" : "asc"))}
        >
          <ArrowDownUp size={15} />
          {order === "asc" ? "Oldest first" : "Newest first"}
        </button>
      </div>

      <div className="episode-list__rows">
        {visible.map((episode) => {
          const isWatched = watched.has(String(episode._id));

          return (
            <Link
              key={episode._id}
              to={`/watch/${episode._id}`}
              className="episode-row"
            >
              <div className="episode-row__number">
                {isWatched ? (
                  <CheckCircle2 size={17} className="episode-row__check" />
                ) : (
                  String(episode.episodeNumber).padStart(2, "0")
                )}
              </div>

              <div className="episode-row__thumb-wrap">
                <Poster
                  src={episode.thumbnailUrl}
                  title={episode.title}
                  className="episode-row__thumb"
                />
                <span className="episode-row__play">
                  <Play size={14} fill="currentColor" />
                </span>
              </div>

              <div className="episode-row__info">
                <div className="episode-row__title">
                  {episode.title}
                  {episode.filler && <span className="tag tag--filler">Filler</span>}
                  {isWatched && <span className="tag tag--watched">Watched</span>}
                </div>
                <div className="episode-row__meta">
                  <span>
                    <Clock3 size={12} /> {episode.durationMinutes || 24}m
                  </span>
                  <span>
                    <Film size={12} /> {formatDate(episode.airedAt)}
                  </span>
                  <span>EP {episode.episodeNumber}</span>
                </div>
              </div>

              <span className="episode-row__action">
                Watch <Play size={13} fill="currentColor" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
