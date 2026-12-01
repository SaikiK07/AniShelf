import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Building2,
  Calendar,
  Clapperboard,
  Play,
  Share2,
  Star,
  Tv,
} from "lucide-react";
import AnimeGrid from "../components/AnimeGrid";
import CommentSection from "../components/CommentSection";
import EpisodeList from "../components/EpisodeList";
import Poster from "../components/Poster";
import SectionHeader from "../components/SectionHeader";
import { ErrorState, PageLoader } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import useWatchlist from "../hooks/useWatchlist";
import {
  episodeLabel,
  formatViews,
  statusLabel,
  truncate,
} from "../utils/format";

export default function AnimeDetailPage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const detail = useFetch(`/anime/${slug}`, [slug]);
  const anime = detail.data?.anime;
  const related = detail.data?.related || [];
  const episodesFetch = useFetch(
    anime ? `/anime/${anime._id}/episodes` : null,
    [anime?._id]
  );
  const history = useFetch(user ? "/users/history" : null);
  const { toggle, isSaved, busyId } = useWatchlist();

  useDocumentTitle(anime?.title || "Anime");

  if (detail.loading) {
    return (
      <div className="container detail-loading">
        <PageLoader label="Loading anime details" />
      </div>
    );
  }

  if (detail.error || !anime) {
    return (
      <div className="container section">
        <ErrorState
          title="Anime not found"
          message={detail.error || "This title may have been removed from the shelf."}
          onRetry={detail.refetch}
        />
        <div className="center-actions">
          <Link to="/browse" className="btn btn--outline">
            <ArrowLeft size={15} /> Back to browse
          </Link>
        </div>
      </div>
    );
  }

  const episodes = episodesFetch.data?.results || [];
  const saved = isSaved(anime._id);
  const busy = busyId === String(anime._id);

  const animeHistory = (history.data?.results || []).filter(
    (entry) => String(entry.anime?._id) === String(anime._id)
  );
  const resumeEntry = animeHistory[0];
  const watchedEpisodeIds = animeHistory.map((entry) => entry.episode?._id);

  const watchEpisode =
    resumeEntry && !resumeEntry.completed
      ? resumeEntry.episode
      : episodes[0] || resumeEntry?.episode || null;
  const watchHref = watchEpisode ? `/watch/${watchEpisode._id}` : null;

  async function handleShare() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: anime.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        addToast("Link copied to clipboard", "success");
      }
    } catch {
      // User cancelled the share sheet.
    }
  }

  return (
    <div className="detail-page">
      <section className="detail-hero">
        <div className="detail-hero__media">
          <img
            src={anime.bannerUrl || "/banners/default.svg"}
            alt=""
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = "/banners/default.svg";
            }}
          />
          <div className="detail-hero__shade" />
        </div>

        <div className="container detail-hero__inner">
          <div className="detail-poster-wrap">
            <Poster
              src={anime.posterUrl}
              title={anime.title}
              className="detail-poster"
              eager
            />
            {anime.rating > 0 && (
              <span className="badge badge--rating detail-poster__rating">
                <Star size={12} fill="currentColor" /> {anime.rating.toFixed(1)}
              </span>
            )}
          </div>

          <div className="detail-info">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/browse">Browse</Link>
              <span>/</span>
              <span>{anime.title}</span>
            </nav>

            <h1>{anime.title}</h1>
            {anime.altTitles?.length > 0 && (
              <p className="detail-alt">{anime.altTitles.join(" • ")}</p>
            )}

            <div className="detail-meta">
              {anime.rating > 0 && (
                <span className="detail-meta__rating">
                  <Star size={14} fill="currentColor" /> {anime.rating.toFixed(1)}
                </span>
              )}
              <span className={`state-${anime.status}`}>
                {statusLabel(anime.status)}
              </span>
              <span>{anime.releaseYear || "TBA"}</span>
              <span className="dot" />
              <span>{anime.type}</span>
              <span className="dot" />
              <span>{anime.totalEpisodes || episodes.length} episodes</span>
              {anime.season && (
                <>
                  <span className="dot" />
                  <span>{anime.season}</span>
                </>
              )}
            </div>

            <div className="detail-genres">
              {(anime.genres || []).map((genre) => (
                <Link
                  key={genre}
                  to={`/browse?genre=${encodeURIComponent(genre)}`}
                  className="genre-pill genre-pill--sm"
                >
                  {genre}
                </Link>
              ))}
            </div>

            <p className="detail-synopsis">{truncate(anime.synopsis, 520)}</p>

            <div className="detail-actions">
              {watchHref ? (
                <Link to={watchHref} className="btn btn--primary btn--lg">
                  <Play size={18} fill="currentColor" />
                  {resumeEntry && !resumeEntry.completed
                    ? `Continue ${episodeLabel(resumeEntry.episode)}`
                    : "Watch episode 1"}
                </Link>
              ) : (
                <button type="button" className="btn btn--primary btn--lg" disabled>
                  <Play size={18} /> Coming soon
                </button>
              )}

              <button
                type="button"
                className={`btn btn--glass btn--lg ${saved ? "is-saved" : ""}`}
                onClick={() => toggle(anime)}
                disabled={busy}
              >
                {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                {saved ? "In My List" : "Add to list"}
              </button>

              <button
                type="button"
                className="btn btn--outline btn--lg"
                onClick={handleShare}
              >
                <Share2 size={17} /> Share
              </button>
            </div>

            <div className="detail-facts">
              <div>
                <Building2 size={15} />
                <span>Studio</span>
                <strong>{anime.studio || "Independent"}</strong>
              </div>
              <div>
                <Calendar size={15} />
                <span>Released</span>
                <strong>{anime.releaseYear || "TBA"}</strong>
              </div>
              <div>
                <Tv size={15} />
                <span>Format</span>
                <strong>{anime.type}</strong>
              </div>
              <div>
                <Clapperboard size={15} />
                <span>Views</span>
                <strong>{formatViews(anime.views)}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container section detail-content" id="episodes">
        <div className="detail-main">
          <SectionHeader
            title="Episodes"
            subtitle={
              episodes.length
                ? `${episodes.length} episode${episodes.length === 1 ? "" : "s"} available to stream.`
                : "Episodes will appear here once they are added."
            }
            icon={<Play size={18} />}
          />

          {episodesFetch.loading ? (
            <div className="skeleton-rows">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="skeleton skeleton--episode-row" />
              ))}
            </div>
          ) : (
            <EpisodeList
              episodes={episodes}
              watchedEpisodeIds={watchedEpisodeIds}
              emptyMessage={
                anime.status === "upcoming"
                  ? "This title is upcoming. Follow it and check back when it premieres."
                  : "The catalog team has not added episodes for this title yet."
              }
            />
          )}

          {anime.status === "upcoming" && (
            <div className="notice notice--info">
              <Calendar size={17} />
              <div>
                <strong>Coming soon</strong>
                <p>
                  {anime.title} is marked as upcoming. Add it to your list so it
                  is easy to find when episodes drop.
                </p>
              </div>
            </div>
          )}

          <CommentSection
            animeId={anime._id}
            heading={`Discussion — ${anime.title}`}
          />
        </div>

        <aside className="detail-side">
          <div className="side-card">
            <h3>About this title</h3>
            <dl className="side-facts">
              <div>
                <dt>Status</dt>
                <dd>{statusLabel(anime.status)}</dd>
              </div>
              <div>
                <dt>Season</dt>
                <dd>{anime.season || "—"}</dd>
              </div>
              <div>
                <dt>Studio</dt>
                <dd>{anime.studio || "—"}</dd>
              </div>
              <div>
                <dt>Episodes</dt>
                <dd>{anime.totalEpisodes || episodes.length}</dd>
              </div>
              <div>
                <dt>Rating</dt>
                <dd>{anime.rating ? `${anime.rating.toFixed(1)} / 10` : "—"}</dd>
              </div>
            </dl>
          </div>

          {related.length > 0 && (
            <div className="side-card">
              <h3>You may also like</h3>
              <div className="side-related">
                {related.slice(0, 4).map((item) => (
                  <Link
                    key={item._id}
                    to={`/anime/${item.slug}`}
                    className="side-related__item"
                  >
                    <Poster
                      src={item.posterUrl}
                      title={item.title}
                      className="side-related__poster"
                    />
                    <span>
                      <strong>{item.title}</strong>
                      <small>
                        {item.releaseYear} • {item.type}
                      </small>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </section>

      {related.length > 0 && (
        <section className="section section--muted">
          <div className="container">
            <SectionHeader
              title="More like this"
              subtitle="Recommendations based on shared genres."
              to={`/browse?genre=${encodeURIComponent(anime.genres?.[0] || "")}`}
            />
            <AnimeGrid anime={related} skeletonCount={6} />
          </div>
        </section>
      )}
    </div>
  );
}
