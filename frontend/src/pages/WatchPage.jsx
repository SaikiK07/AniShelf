import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListVideo,
  Play,
  SkipForward,
  Star,
} from "lucide-react";
import CommentSection from "../components/CommentSection";
import Poster from "../components/Poster";
import VideoPlayer from "../components/VideoPlayer";
import { ErrorState, PageLoader } from "../components/States";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import {
  episodeLabel,
  formatDate,
  formatViews,
  statusLabel,
  timeAgo,
} from "../utils/format";

export default function WatchPage() {
  const { episodeId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const detail = useFetch(`/episodes/${episodeId}`, [episodeId]);
  const episode = detail.data?.episode;
  const anime = detail.data?.anime;
  const prev = detail.data?.prev;
  const next = detail.data?.next;

  const episodesFetch = useFetch(
    anime ? `/anime/${anime._id}/episodes` : null,
    [anime?._id]
  );
  const history = useFetch(user ? "/users/history" : null);

  const [autoplay, setAutoplay] = useState(true);
  const lastSavedRef = useRef(0);
  const latestRef = useRef({ currentTime: 0, duration: 0 });
  const viewedRef = useRef(null);

  useDocumentTitle(
    episode && anime ? `${anime.title} — ${episodeLabel(episode)}` : "Watch"
  );

  useEffect(() => {
    if (!episode || !anime) return;
    if (viewedRef.current === episode._id) return;
    viewedRef.current = episode._id;
    api.post(`/episodes/${episode._id}/view`).catch(() => {});
  }, [episode, anime]);

  useEffect(() => {
    if (!episode) return;
    const timer = setTimeout(() => {
      const active = document.querySelector(".episode-side__item.is-active");
      active?.scrollIntoView({ block: "nearest" });
    }, 120);
    return () => clearTimeout(timer);
  }, [episode?._id, episodesFetch.data?.results?.length]);

  const resumeEntry = (history.data?.results || []).find(
    (entry) => String(entry.episode?._id) === String(episodeId)
  );

  const startAt =
    resumeEntry && !resumeEntry.completed && resumeEntry.progress > 5
      ? Math.floor(resumeEntry.progress)
      : 0;

  function saveProgress({ currentTime, duration }) {
    latestRef.current = { currentTime, duration };

    if (!user || !episode || !anime || duration <= 0) return;

    const now = Date.now();
    if (now - lastSavedRef.current < 4000) return;
    lastSavedRef.current = now;

    api
      .post("/users/history", {
        animeId: anime._id,
        episodeId: episode._id,
        progress: Math.floor(currentTime),
        duration: Math.floor(duration),
      })
      .catch(() => {});
  }

  useEffect(() => {
    return () => {
      const { currentTime, duration } = latestRef.current;
      if (user && episode && anime && duration > 0 && currentTime > 0) {
        api
          .post("/users/history", {
            animeId: anime._id,
            episodeId: episode._id,
            progress: Math.floor(currentTime),
            duration: Math.floor(duration),
          })
          .catch(() => {});
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, episode?._id, anime?._id]);

  function handleEnded() {
    if (autoplay && next) {
      navigate(`/watch/${next._id}`);
    } else {
      addToast("Episode finished", "success");
    }
  }

  if (detail.loading) {
    return (
      <div className="container watch-loading">
        <PageLoader label="Loading episode" />
      </div>
    );
  }

  if (detail.error || !episode || !anime) {
    return (
      <div className="container section">
        <ErrorState
          title="Episode unavailable"
          message={
            detail.error ||
            "This episode may have been removed or the link is incorrect."
          }
          onRetry={detail.refetch}
        />
        <div className="center-actions">
          <Link to="/browse" className="btn btn--outline">
            <ArrowLeft size={15} /> Browse anime
          </Link>
        </div>
      </div>
    );
  }

  const episodes = episodesFetch.data?.results || [];
  const currentIndex = episodes.findIndex(
    (item) => String(item._id) === String(episode._id)
  );

  return (
    <div className="watch-page">
      <div className="container watch-breadcrumb">
        <Link to="/">
          <ChevronLeft size={14} /> Home
        </Link>
        <span>/</span>
        <Link to={`/anime/${anime.slug}`}>{anime.title}</Link>
        <span>/</span>
        <span>{episodeLabel(episode)}</span>
      </div>

      <div className="container watch-layout">
        <div className="watch-main">
          <VideoPlayer
            key={`${episode._id}-${startAt > 5 ? "resume" : "fresh"}`}
            src={episode.videoUrl}
            poster={episode.thumbnailUrl || anime.bannerUrl}
            title={`${anime.title} — ${episode.title}`}
            startAt={startAt}
            onProgress={saveProgress}
            onEnded={handleEnded}
          />

          <div className="watch-head">
            <div className="watch-head__text">
              <Link to={`/anime/${anime.slug}`} className="watch-head__anime">
                {anime.title}
              </Link>
              <h1>
                <span>{episodeLabel(episode)}</span> {episode.title}
              </h1>
              <div className="watch-meta">
                <span>{formatDate(episode.airedAt)}</span>
                <span className="dot" />
                <span>{episode.durationMinutes || 24} min</span>
                <span className="dot" />
                <span>{formatViews(episode.views)} views</span>
                {anime.rating > 0 && (
                  <>
                    <span className="dot" />
                    <span className="watch-meta__rating">
                      <Star size={12} fill="currentColor" /> {anime.rating.toFixed(1)}
                    </span>
                  </>
                )}
                <span className={`state-${anime.status}`}>
                  {statusLabel(anime.status)}
                </span>
              </div>
            </div>

            <div className="watch-head__actions">
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={autoplay}
                  onChange={(event) => setAutoplay(event.target.checked)}
                />
                <span className="toggle__track">
                  <span className="toggle__thumb" />
                </span>
                Autoplay next
              </label>

              <div className="watch-nav">
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => prev && navigate(`/watch/${prev._id}`)}
                  disabled={!prev}
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => next && navigate(`/watch/${next._id}`)}
                  disabled={!next}
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>

          {episode.synopsis && (
            <div className="watch-synopsis">
              <h2>Episode synopsis</h2>
              <p>{episode.synopsis}</p>
            </div>
          )}

          <div className="notice notice--info watch-notice">
            <Play size={17} />
            <div>
              <strong>Demo stream</strong>
              <p>
                This episode streams a public sample video. The player supports
                MP4 and HLS sources, so admins can point episodes at real,
                licensed video URLs.
              </p>
            </div>
          </div>

          {next && (
            <Link to={`/watch/${next._id}`} className="up-next">
              <div className="up-next__label">
                <SkipForward size={16} /> Up next
              </div>
              <div className="up-next__body">
                <Poster
                  src={next.thumbnailUrl}
                  title={next.title}
                  className="up-next__thumb"
                />
                <div>
                  <strong>
                    {episodeLabel(next)} — {next.title}
                  </strong>
                  <span>{next.durationMinutes || 24} min</span>
                </div>
                <ArrowRight size={18} />
              </div>
            </Link>
          )}

          <CommentSection
            animeId={anime._id}
            episodeId={episode._id}
            heading={`Episode comments — ${episodeLabel(episode)}`}
          />
        </div>

        <aside className="watch-side">
          <div className="watch-anime-card">
            <Poster
              src={anime.posterUrl}
              title={anime.title}
              className="watch-anime-card__poster"
            />
            <div className="watch-anime-card__info">
              <Link to={`/anime/${anime.slug}`}>{anime.title}</Link>
              <span>
                {anime.releaseYear} • {anime.type} • {anime.totalEpisodes} EP
              </span>
              <div className="watch-anime-card__genres">
                {(anime.genres || []).slice(0, 3).map((genre) => (
                  <span key={genre}>{genre}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="episode-side">
            <div className="episode-side__head">
              <h2>
                <ListVideo size={17} /> Episodes
              </h2>
              <span>
                {currentIndex >= 0
                  ? `${currentIndex + 1} / ${episodes.length}`
                  : `${episodes.length} total`}
              </span>
            </div>

            {episodesFetch.loading ? (
              <div className="episode-side__loading">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="skeleton skeleton--side-row" />
                ))}
              </div>
            ) : (
              <div className="episode-side__list">
                {episodes.map((item) => {
                  const active = String(item._id) === String(episode._id);
                  const watched = (history.data?.results || []).some(
                    (entry) =>
                      String(entry.episode?._id) === String(item._id) &&
                      entry.completed
                  );

                  return (
                    <Link
                      key={item._id}
                      to={`/watch/${item._id}`}
                      className={`episode-side__item ${active ? "is-active" : ""}`}
                    >
                      <span className="episode-side__number">
                        {watched ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          String(item.episodeNumber).padStart(2, "0")
                        )}
                      </span>
                      <span className="episode-side__text">
                        <strong>{item.title}</strong>
                        <small>
                          {episodeLabel(item)} • {item.durationMinutes || 24}m
                        </small>
                      </span>
                      {active && <Play size={14} fill="currentColor" />}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {resumeEntry && (
            <div className="watch-resume-note">
              <CheckCircle2 size={16} />
              <span>
                Last watched {timeAgo(resumeEntry.updatedAt)} — resuming at{" "}
                {startAt > 0 ? `${Math.floor(startAt / 60)}m` : "the start"}.
              </span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
