import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/format";
import Brand from "./Brand";
import { SearchIcon } from "./Icons";

function navClass({ isActive }) {
  return isActive ? "nav-link is-active" : "nav-link";
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function handleSearch(event) {
    event.preventDefault();
    const value = query.trim();
    navigate(
      value ? `/browse?search=${encodeURIComponent(value)}` : "/browse"
    );
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Brand />

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/" end className={navClass}>
            Home
          </NavLink>
          <NavLink to="/browse" className={navClass}>
            Browse
          </NavLink>
          {user && (
            <NavLink to="/profile" className={navClass}>
              Profile
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <form className="nav-search" onSubmit={handleSearch} role="search">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search anime"
            aria-label="Search anime"
          />
          <button type="submit" aria-label="Search">
            <SearchIcon size={15} />
          </button>
        </form>

        <div className="nav-account">
          {user ? (
            <>
              <Link
                to="/profile"
                className="user-chip"
                title="View profile"
                aria-label={`View profile for ${user.username}`}
              >
                <span className="avatar avatar--sm">
                  {initials(user.username)}
                </span>
                <span className="user-chip__name">{user.username}</span>
                {isAdmin && <span className="badge badge--admin">Admin</span>}
              </Link>
              <button type="button" className="btn btn--sm" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--sm">
                Sign in
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
