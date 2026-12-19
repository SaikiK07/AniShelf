import { Link, useParams } from "react-router-dom";
import VideoPlayer from "../components/VideoPlayer";
import { ErrorState, Loading, PageLoader } from "../components/States";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import { formatDate } from "../utils/format";

export default function WatchPage() {
  const { episodeId } = useParams();
  const detail = useFetch(`/episodes/${episodeId}`, [episodeId]);

  const episode = detail.data?.episode;
  const anime = detail.data?.anime;
  const prev = detail.data?.prev;
  const next = detail.data?.next;

  const episodesFetch = useFetch(
    anime ? `/anime/${anime._id}/episodes` : null,
    [anime?._id]
  );
  const episodes = episodesFetch.data?.results || [];

  useDocumentTitle(
    episode && anime
      ? `${anime.title} - Episode ${episode.episodeNumber}`
      : "Watch"
  );

  if (detail.loading) {
    return (
      <div className="container section">
        <PageLoader label="Loading episode..." />
      </div>
    );
  }

  if (detail.error || !episode || !anime) {
    return (
      <div className="container section">
        <ErrorState
          title="Episode not found"
          message={detail.error || "This episode may have been removed."}
          onRetry={detail.refetch}
        />
        <p className="actions">
          <Link to="/browse" className="btn">
            Browse anime
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="watch-page">
      <div className="container section watch-layout">
        <div className="watch-main">
          <p className="breadcrumb">
            <Link to={`/anime/${anime.slug}`}>{anime.title}</Link>
            <span>/</span>
            Episode {episode.episodeNumber}
          </p>

          <VideoPlayer
            key={episode._id}
            src={episode.videoUrl}
            poster={episode.thumbnailUrl || undefined}
            title={`${anime.title} - ${episode.title}`}
          />

          <h1>
            Episode {episode.episodeNumber}: {episode.title}
          </h1>
          <p className="meta">
            {[
              anime.title,
              `${episode.durationMinutes || 24} min`,
              episode.airedAt ? formatDate(episode.airedAt) : null,
            ]
              .filter(Boolean)
              .join(" - ")}
          </p>

          <div className="watch-nav">
            {prev ? (
              <Link to={`/watch/${prev._id}`} className="btn">
                Previous: {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to={`/watch/${next._id}`} className="btn btn--primary">
                Next: {next.title}
              </Link>
            )}
          </div>
        </div>

        <aside className="watch-side">
          <h2>Episodes</h2>
          <p className="meta">
            <Link to={`/anime/${anime.slug}`}>
              View anime details and comments
            </Link>
          </p>

          {episodesFetch.loading ? (
            <Loading />
          ) : episodes.length === 0 ? (
            <p className="muted">No episodes found.</p>
          ) : (
            <ol className="watch-episodes">
              {episodes.map((item) => {
                const active = String(item._id) === String(episode._id);
                return (
                  <li key={item._id}>
                    <Link
                      to={`/watch/${item._id}`}
                      className={active ? "is-active" : ""}
                    >
                      <span>
                        {item.episodeNumber}. {item.title}
                      </span>
                      <span className="meta">
                        {item.durationMinutes || 24} min
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </aside>
      </div>
    </div>
  );
}
