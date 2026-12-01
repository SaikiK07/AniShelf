import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Play,
  Star,
} from "lucide-react";
import useFetch from "../hooks/useFetch";
import useWatchlist from "../hooks/useWatchlist";
import { statusLabel, truncate } from "../utils/format";

export default function HeroCarousel() {
  const { data, loading } = useFetch("/anime/featured");
  const featured = data?.results || [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { toggle, isSaved, busyId } = useWatchlist();

  useEffect(() => {
    if (index >= featured.length) setIndex(0);
  }, [featured.length, index]);

  useEffect(() => {
    if (featured.length < 2 || paused) return undefined;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % featured.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [featured.length, paused]);

  if (loading) {
    return (
      <section className="hero hero--loading">
        <div className="container hero__loading-inner">
          <div className="skeleton skeleton--eyebrow" />
          <div className="skeleton skeleton--hero-title" />
          <div className="skeleton skeleton--text" />
          <div className="skeleton skeleton--text skeleton--short" />
          <div className="skeleton skeleton--button" />
        </div>
      </section>
    );
  }

  if (!featured.length) return null;

  const anime = featured[index];
  const saved = isSaved(anime._id);
  const busy = busyId === String(anime._id);

  const go = (direction) => {
    setIndex((current) => {
      const next = current + direction;
      if (next < 0) return featured.length - 1;
      if (next >= featured.length) return 0;
      return next;
    });
  };

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured anime"
    >
      <div className="hero__media">
        <img
          key={anime.slug}
          src={anime.bannerUrl || "/banners/default.svg"}
          alt=""
          className="hero__bg"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = "/banners/default.svg";
          }}
        />
        <div className="hero__overlay" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content" key={anime.slug}>
          <span className="hero__eyebrow">Featured series</span>

          <h1 className="hero__title">{anime.title}</h1>

          <div className="hero__meta">
            {anime.rating > 0 && (
              <span className="hero__rating">
                <Star size={13} fill="currentColor" /> {anime.rating.toFixed(1)}
              </span>
            )}
            <span>{anime.releaseYear || "TBA"}</span>
            <span className="dot" />
            <span>{anime.type}</span>
            <span className="dot" />
            <span>{anime.totalEpisodes || 0} episodes</span>
            <span className={`hero__status state-${anime.status}`}>
              {statusLabel(anime.status)}
            </span>
          </div>

          <p className="hero__synopsis">{truncate(anime.synopsis, 240)}</p>

          <div className="hero__genres">
            {(anime.genres || []).map((genre) => (
              <Link
                key={genre}
                to={`/browse?genre=${encodeURIComponent(genre)}`}
                className="hero__genre"
              >
                {genre}
              </Link>
            ))}
          </div>

          <div className="hero__actions">
            <Link to={`/anime/${anime.slug}`} className="btn btn--primary btn--lg">
              <Play size={17} fill="currentColor" /> Watch now
            </Link>
            <button
              type="button"
              className={`btn btn--glass btn--lg ${saved ? "is-saved" : ""}`}
              onClick={() => toggle(anime)}
              disabled={busy}
            >
              {saved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
              {saved ? "In My List" : "Add to list"}
            </button>
          </div>
        </div>
      </div>

      {featured.length > 1 && (
        <div className="hero__controls">
          <button
            type="button"
            className="hero__arrow"
            onClick={() => go(-1)}
            aria-label="Previous featured anime"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="hero__dots">
            {featured.map((item, dotIndex) => (
              <button
                key={item._id}
                type="button"
                className={`hero__dot ${dotIndex === index ? "is-active" : ""}`}
                onClick={() => setIndex(dotIndex)}
                aria-label={`Go to slide ${dotIndex + 1}`}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero__arrow"
            onClick={() => go(1)}
            aria-label="Next featured anime"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
