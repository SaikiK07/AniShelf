import { Link } from "react-router-dom";
import AnimeGrid from "../components/AnimeGrid";
import { BookmarkIcon, PlayIcon, StarIcon } from "../components/Icons";
import Poster from "../components/Poster";
import { useAuth } from "../context/AuthContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import useWatchlist from "../hooks/useWatchlist";
import { statusLabel, truncate } from "../utils/format";

function FeaturedHero({ anime }) {
  const { toggle, isSaved, busyId } = useWatchlist();
  const saved = isSaved(anime._id);
  const busy = busyId === String(anime._id);

  return (
    <section className="hero">
      {anime.posterUrl && (
        <div
          className="hero__backdrop"
          style={{ backgroundImage: `url("${anime.posterUrl}")` }}
          aria-hidden="true"
        />
      )}
      <div className="hero__overlay" aria-hidden="true" />

      <div className="container hero__inner">
        <div className="hero__content">
          <span className="eyebrow">Featured anime</span>
          <h1>{anime.title}</h1>

          <div className="hero__meta">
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
            {anime.totalEpisodes > 0 && (
              <span className="pill">{anime.totalEpisodes} episodes</span>
            )}
          </div>

          {(anime.genres || []).length > 0 && (
            <div className="hero__genres">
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

          <p className="hero__synopsis">
            {anime.synopsis
              ? truncate(anime.synopsis, 240)
              : "No synopsis has been added for this title yet."}
          </p>

          <div className="hero__actions">
            <Link to={`/anime/${anime.slug}`} className="btn btn--primary">
              <PlayIcon size={15} />
              View episodes
            </Link>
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

        <Link
          to={`/anime/${anime.slug}`}
          className="hero__poster"
          aria-label={anime.title}
        >
          <Poster src={anime.posterUrl} title={anime.title} eager />
        </Link>
      </div>
    </section>
  );
}

function EmptyHero({ user, isAdmin }) {
  return (
    <section className="hero hero--plain">
      <div className="hero__overlay" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__content">
          <span className="eyebrow">Anime streaming and watchlist</span>
          <h1>Find your next anime to watch.</h1>
          <p className="hero__synopsis">
            Browse the catalog, follow episodes, keep a personal watchlist and
            join the discussion. The catalog is managed by an admin account.
          </p>
          <div className="hero__actions">
            {user ? (
              <Link to="/browse" className="btn btn--primary">
                Browse anime
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn--primary">
                  Create account
                </Link>
                <Link to="/login" className="btn">
                  Sign in
                </Link>
              </>
            )}
            {isAdmin && (
              <Link to="/admin" className="btn">
                Open admin page
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  useDocumentTitle("Home");
  const { user, isAdmin } = useAuth();
  const list = useFetch("/anime");
  const genres = useFetch("/anime/genres");

  const items = list.data?.results || [];
  const genreList = genres.data?.results || [];

  // Pick the highest rated title for the spotlight, or the newest one.
  const featured =
    [...items].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0] || null;

  const latest = items.slice(0, 12);

  return (
    <div className="home-page">
      {featured ? (
        <FeaturedHero anime={featured} />
      ) : (
        <EmptyHero user={user} isAdmin={isAdmin} />
      )}

      {genreList.length > 0 && (
        <div className="container genre-strip">
          <span className="genre-strip__label">Genres:</span>
          {genreList.map((genre) => (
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

      <section className="container section">
        <div className="section-head">
          <h2>{items.length > 0 ? "Latest additions" : "Catalog"}</h2>
          <Link to="/browse">Browse all</Link>
        </div>

        <AnimeGrid
          anime={latest}
          loading={list.loading}
          error={list.error}
          onRetry={list.refetch}
          emptyTitle="No anime in the catalog yet"
          emptyMessage={
            isAdmin
              ? "Add your first title from the admin page to get the catalog started."
              : "An admin can add anime from the admin page."
          }
          action={
            isAdmin ? (
              <Link to="/admin" className="btn btn--primary">
                Open admin page
              </Link>
            ) : null
          }
        />
      </section>
    </div>
  );
}
