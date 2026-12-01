import { Link } from "react-router-dom";
import { AtSign, Code2, Play } from "lucide-react";

const GENRES = ["Action", "Fantasy", "Romance", "Sci-Fi", "Comedy", "Mystery"];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <Link to="/" className="logo">
            <span className="logo__mark">
              <Play size={16} fill="currentColor" />
            </span>
            <span className="logo__text">
              Ani<span>Shelf</span>
            </span>
          </Link>
          <p>
            A modern anime streaming and tracking experience built with the MERN
            stack. Discover, stream and keep every story on your shelf.
          </p>
          <div className="footer__socials">
            <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
              <Code2 size={18} />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
              <AtSign size={18} />
            </a>
          </div>
        </div>

        <div className="footer__column">
          <h3>Browse</h3>
          <Link to="/browse">All anime</Link>
          <Link to="/browse?sort=popular">Trending now</Link>
          <Link to="/browse?sort=rating">Top rated</Link>
          <Link to="/browse?status=airing">Currently airing</Link>
          <Link to="/browse?type=Movie">Movies</Link>
        </div>

        <div className="footer__column">
          <h3>Genres</h3>
          {GENRES.map((genre) => (
            <Link key={genre} to={`/browse?genre=${genre}`}>
              {genre}
            </Link>
          ))}
        </div>

        <div className="footer__column">
          <h3>Account</h3>
          <Link to="/profile">My profile</Link>
          <Link to="/profile?tab=watchlist">My list</Link>
          <Link to="/profile?tab=history">Watch history</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/register">Create account</Link>
        </div>
      </div>

      <div className="container footer__bottom">
        <p>
          © {new Date().getFullYear()} AniShelf. A portfolio/demo project. All
          titles, synopses and artwork are original demo content.
        </p>
        <p>
          Sample videos are provided by Google&apos;s public sample bucket and
          Mux&apos;s public HLS test streams.
        </p>
      </div>
    </footer>
  );
}
