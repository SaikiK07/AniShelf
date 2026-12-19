import { Link, useParams } from "react-router-dom";
import CommentSection from "../components/CommentSection";
import EpisodeList from "../components/EpisodeList";
import { BookmarkIcon, PlayIcon, StarIcon } from "../components/Icons";
import Poster from "../components/Poster";
import { ErrorState, PageLoader } from "../components/States";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import useWatchlist from "../hooks/useWatchlist";
import { statusLabel } from "../utils/format";

export default function AnimeDetailPage() {
  const { slug } = useParams();
  const detail = useFetch(`/anime/${slug}`, [slug]);
  const { toggle, isSaved, busyId } = useWatchlist();

  const anime = detail.data?.anime;
  const episodes = detail.data?.episodes || [];

  useDocumentTitle(anime?.title || "Anime");

  if (detail.loading) {
    return (
      <div className="container section">
        <PageLoader label="Loading anime..." />
      </div>
    );
  }

  if (detail.error || !anime) {
    return (
      <div className="container section">
        <ErrorState
          title="Anime not found"
          message={detail.error || "This title may have been removed."}
          onRetry={detail.refetch}
        />
        <p className="actions">
          <Link to="/browse" className="btn">
            Back to browse
          </Link>
        </p>
      </div>
    );
  }

  const saved = isSaved(anime._id);
  const busy = busyId === String(anime._id);
  const firstEpisode = episodes[0];

  return (
    <div className="detail-page">
      <div className="backdrop">
        {anime.posterUrl && (
          <div
            className="backdrop__image"
            style={{ backgroundImage: `url("${anime.posterUrl}")` }}
            aria-hidden="true"
          />
        )}
        <div className="backdrop__overlay" aria-hidden="true" />

        <div className="container backdrop__content">
          <p className="breadcrumb">
            <Link to="/browse">Browse</Link>
            <span>/</span>
            {anime.title}
          </p>

          <div className="detail-top">
            <Poster
              src={anime.posterUrl}
              title={anime.title}
              className="detail-poster"
              eager
            />

            <div className="detail-info">
              <h1>{anime.title}</h1>

              <div className="detail-pills">
                {anime.rating > 0 && (
                  <span className="pill pill--rating">
                    <StarIcon size={13} />
                    {anime.rating.toFixed(1)}
                  </span>
                )}
                {anime.releaseYear && (
                  <span className="pill">{anime.releaseYear}</span>
                )}
                {anime.type && <span className="pill">{anime.type}</span>}
                <span className={`badge badge--${anime.status}`}>
                  {statusLabel(anime.status)}
                </span>
                {anime.studio && <span className="pill">{anime.studio}</span>}
                <span className="pill">
                  {episodes.length}{" "}
                  {episodes.length === 1 ? "episode" : "episodes"}
                </span>
              </div>

              {(anime.genres || []).length > 0 && (
                <div className="genres">
                  {anime.genres.map((genre) => (
                    <Link
                      key={genre}
                      to={`/browse?genre=${encodeURIComponent(genre)}`}
                      className="tag"
                    >
                      {genre}
                    </Link>
                  ))}
                </div>
              )}

              <p className="synopsis">
                {anime.synopsis ||
                  "No synopsis has been added for this title yet."}
              </p>

              <div className="actions">
                {firstEpisode ? (
                  <Link
                    to={`/watch/${firstEpisode._id}`}
                    className="btn btn--primary"
                  >
                    <PlayIcon size={15} />
                    Watch episode {firstEpisode.episodeNumber}
                  </Link>
                ) : (
                  <span className="muted">No episodes available yet.</span>
                )}
                <button
                  type="button"
                  className="btn"
                  onClick={() => toggle(anime)}
                  disabled={busy}
                >
                  <BookmarkIcon size={15} filled={saved} />
                  {saved ? "In your list" : "Add to list"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container section">
        <div className="section-head">
          <h2>Episodes</h2>
          <span className="meta">
            {episodes.length}{" "}
            {episodes.length === 1 ? "episode" : "episodes"}
          </span>
        </div>
        <EpisodeList episodes={episodes} />
      </div>

      <div className="container section">
        <CommentSection animeId={anime._id} heading="Comments" />
      </div>
    </div>
  );
}
