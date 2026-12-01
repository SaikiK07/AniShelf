import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Clock3,
  Compass,
  Flame,
  Play,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import HeroCarousel from "../components/HeroCarousel";
import SectionHeader from "../components/SectionHeader";
import AnimeGrid from "../components/AnimeGrid";
import EpisodeCard from "../components/EpisodeCard";
import GenrePills from "../components/GenrePills";
import Poster from "../components/Poster";
import useFetch from "../hooks/useFetch";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { useAuth } from "../context/AuthContext";
import { episodeLabel, formatMinutes, timeAgo } from "../utils/format";

export default function HomePage() {
  useDocumentTitle();
  const { user } = useAuth();

  const trending = useFetch("/anime?sort=popular&limit=10");
  const latest = useFetch("/anime/latest-episodes?limit=8");
  const topRated = useFetch("/anime?sort=rating&limit=8");
  const genres = useFetch("/anime/genres");
  const continueWatching = useFetch(
    user ? "/users/continue-watching" : null
  );

  const continueItems = continueWatching.data?.results || [];

  return (
    <div className="home">
      <HeroCarousel />

      {user && continueItems.length > 0 && (
        <section className="section section--tight">
          <div className="container">
            <SectionHeader
              title="Continue watching"
              subtitle={`Pick up where you left off, ${user.username}.`}
              icon={<Clock3 size={19} />}
              to="/profile?tab=continue"
              linkLabel="View all"
            />
            <div className="continue-row">
              {continueItems.map((item) => (
                <Link
                  key={item.episode._id}
                  to={`/watch/${item.episode._id}`}
                  className="continue-card"
                >
                  <div className="continue-card__thumb-wrap">
                    <Poster
                      src={
                        item.anime.bannerUrl ||
                        item.anime.posterUrl ||
                        item.episode.thumbnailUrl
                      }
                      title={item.anime.title}
                      className="continue-card__thumb"
                    />
                    <span className="continue-card__shade" />
                    <span className="continue-card__play">
                      <Play size={17} fill="currentColor" />
                    </span>
                    <span className="badge badge--episode">
                      {episodeLabel(item.episode)}
                    </span>
                  </div>
                  <div className="continue-card__body">
                    <strong>{item.anime.title}</strong>
                    <small>{item.episode.title}</small>
                    <div className="progress">
                      <span style={{ width: `${item.percent || 0}%` }} />
                    </div>
                    <div className="continue-card__meta">
                      <span>{item.percent || 0}% watched</span>
                      <span>{timeAgo(item.updatedAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container">
          <SectionHeader
            title="Trending now"
            subtitle="The shows everyone on AniShelf is watching this week."
            icon={<Flame size={19} />}
            to="/browse?sort=popular"
          />
          <AnimeGrid
            anime={trending.data?.results || []}
            loading={trending.loading}
            error={trending.error}
            onRetry={trending.refetch}
            skeletonCount={10}
          />
        </div>
      </section>

      <section className="section section--muted">
        <div className="container">
          <SectionHeader
            title="Fresh episodes"
            subtitle="Newly added episodes, ready to stream."
            icon={<Play size={18} />}
            to="/browse?sort=latest"
          />

          {latest.loading ? (
            <div className="episode-grid">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="skeleton skeleton--episode-card" />
              ))}
            </div>
          ) : latest.error ? (
            <p className="inline-error">{latest.error}</p>
          ) : (
            <div className="episode-grid">
              {(latest.data?.results || []).map((episode) => (
                <EpisodeCard key={episode._id} episode={episode} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeader
            title="Top rated"
            subtitle="The highest-scoring stories on the shelf."
            icon={<Star size={18} />}
            to="/browse?sort=rating"
          />
          <AnimeGrid
            anime={topRated.data?.results || []}
            loading={topRated.loading}
            error={topRated.error}
            onRetry={topRated.refetch}
            skeletonCount={8}
          />
        </div>
      </section>

      <section className="section section--muted">
        <div className="container">
          <SectionHeader
            title="Browse by genre"
            subtitle="Explore titles by genre."
            icon={<Compass size={19} />}
            to="/browse"
            linkLabel="Open catalog"
          />
          {genres.loading ? (
            <div className="genre-pills">
              {Array.from({ length: 10 }).map((_, index) => (
                <span key={index} className="skeleton skeleton--pill" />
              ))}
            </div>
          ) : (
            <GenrePills genres={genres.data?.results || []} asLinks limit={16} />
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="feature-band">
            <div className="feature-band__content">
              <span className="eyebrow">
                <Sparkles size={14} /> Member features
              </span>
              <h2>Your watchlist, history and progress in one place.</h2>
              <p>
                Create a free account to save anime, resume episodes and join
                the discussion under every episode.
              </p>
              <div className="feature-band__actions">
                {user ? (
                  <>
                    <Link to="/profile" className="btn btn--primary btn--lg">
                      <Bookmark size={17} /> Open my shelf
                    </Link>
                    <Link
                      to="/browse"
                      className="btn btn--outline btn--lg"
                    >
                      Browse anime <ArrowRight size={16} />
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/register" className="btn btn--primary btn--lg">
                      <Sparkles size={17} /> Create free account
                    </Link>
                    <Link to="/login" className="btn btn--outline btn--lg">
                      Sign in
                    </Link>
                  </>
                )}
              </div>
            </div>

            <div className="feature-band__cards">
              <div className="feature-mini">
                <TrendingUp size={20} />
                <strong>Track progress</strong>
                <span>Resume every episode exactly where you stopped.</span>
              </div>
              <div className="feature-mini">
                <Users size={20} />
                <strong>Community</strong>
                <span>Comment, like and react with other fans.</span>
              </div>
              <div className="feature-mini">
                <Clock3 size={20} />
                <strong>History</strong>
                <span>See how many minutes you have watched.</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
