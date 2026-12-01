import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  Compass,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  Play,
  Search,
  Settings,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useDebounce from "../hooks/useDebounce";
import useFetch from "../hooks/useFetch";
import { initials } from "../utils/format";
import Poster from "./Poster";

function Avatar({ user }) {
  if (user?.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.username}
        className="avatar avatar--sm"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
    );
  }

  return (
    <span className="avatar avatar--sm avatar--fallback">
      {initials(user?.username || "?")}
    </span>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const searchRef = useRef(null);
  const userRef = useRef(null);
  const debouncedQuery = useDebounce(query, 280);

  const searchUrl =
    debouncedQuery.trim().length >= 2
      ? `/anime?search=${encodeURIComponent(debouncedQuery.trim())}&limit=6`
      : null;
  const { data: searchData, loading: searching } = useFetch(searchUrl);
  const suggestions = searchData?.results || [];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setUserOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    function handleClick(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setUserOpen(false);
      }
    }

    function handleKey(event) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setUserOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    navigate(`/browse?search=${encodeURIComponent(value)}`);
    setQuery("");
    setSearchOpen(false);
  }

  function handleLogout() {
    logout();
    setUserOpen(false);
    navigate("/");
  }

  const navLinks = [
    { to: "/", label: "Home", icon: Compass, end: true },
    { to: "/browse", label: "Browse", icon: Search },
    { to: "/browse?sort=popular", label: "Trending", icon: Flame },
    ...(user
      ? [{ to: "/profile?tab=watchlist", label: "My List", icon: Bookmark }]
      : []),
  ];

  return (
    <header className={`navbar ${scrolled ? "is-scrolled" : ""}`}>
      <div className="container navbar__inner">
        <Link to="/" className="logo" aria-label="AniShelf home">
          <span className="logo__mark">
            <Play size={17} fill="currentColor" />
          </span>
          <span className="logo__text">
            Ani<span>Shelf</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {navLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `nav-link ${isActive ? "is-active" : ""}`
              }
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar__right">
          <div className="nav-search" ref={searchRef}>
            <form className="nav-search__form" onSubmit={submitSearch} role="search">
              <Search size={17} className="nav-search__icon" />
              <input
                type="search"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search anime…"
                aria-label="Search anime"
              />
              {query && (
                <button
                  type="button"
                  className="nav-search__clear"
                  onClick={() => {
                    setQuery("");
                    setSearchOpen(false);
                  }}
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {searchOpen && debouncedQuery.trim().length >= 2 && (
              <div className="search-dropdown">
                {searching ? (
                  <div className="search-dropdown__state">Searching…</div>
                ) : suggestions.length ? (
                  <>
                    {suggestions.map((anime) => (
                      <Link
                        key={anime._id}
                        to={`/anime/${anime.slug}`}
                        className="search-result"
                        onClick={() => {
                          setQuery("");
                          setSearchOpen(false);
                        }}
                      >
                        <Poster
                          src={anime.posterUrl}
                          title={anime.title}
                          className="search-result__poster"
                        />
                        <span className="search-result__text">
                          <strong>{anime.title}</strong>
                          <small>
                            {anime.releaseYear} • {anime.type} •{" "}
                            {anime.genres?.slice(0, 2).join(", ")}
                          </small>
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      className="search-dropdown__all"
                      onClick={submitSearch}
                    >
                      See all results for “{debouncedQuery.trim()}”
                    </button>
                  </>
                ) : (
                  <div className="search-dropdown__state">
                    No results for “{debouncedQuery.trim()}”
                  </div>
                )}
              </div>
            )}
          </div>

          {user ? (
            <div className="user-menu" ref={userRef}>
              <button
                type="button"
                className="user-menu__trigger"
                onClick={() => setUserOpen((current) => !current)}
                aria-expanded={userOpen}
              >
                <Avatar user={user} />
                <span className="user-menu__name">{user.username}</span>
                <ChevronDown size={14} />
              </button>

              {userOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown__head">
                    <Avatar user={user} />
                    <div>
                      <strong>{user.username}</strong>
                      <small>{user.email}</small>
                    </div>
                  </div>
                  <Link to="/profile" className="user-dropdown__item">
                    <User size={16} /> Profile
                  </Link>
                  <Link
                    to="/profile?tab=watchlist"
                    className="user-dropdown__item"
                  >
                    <Bookmark size={16} /> My List
                  </Link>
                  <Link
                    to="/profile?tab=settings"
                    className="user-dropdown__item"
                  >
                    <Settings size={16} /> Settings
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="user-dropdown__item">
                      <LayoutDashboard size={16} /> Admin dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    className="user-dropdown__item user-dropdown__item--danger"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn--ghost btn--sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Join free
              </Link>
            </div>
          )}

          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileOpen((current) => !current)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-menu">
          <form className="mobile-search" onSubmit={submitSearch}>
            <Search size={17} />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search anime…"
              aria-label="Search anime"
            />
            <button type="submit" className="btn btn--primary btn--sm">
              Go
            </button>
          </form>

          <nav className="mobile-menu__links" aria-label="Mobile navigation">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={label}
                to={to}
                className={({ isActive }) =>
                  `mobile-menu__link ${isActive ? "is-active" : ""}`
                }
              >
                <Icon size={18} /> {label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className="mobile-menu__link">
                <LayoutDashboard size={18} /> Admin dashboard
              </NavLink>
            )}
          </nav>

          {!user && (
            <div className="mobile-menu__auth">
              <Link to="/login" className="btn btn--outline">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--primary">
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
