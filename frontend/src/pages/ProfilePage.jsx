import { useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import Poster from "../components/Poster";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import { formatDate, initials, statusLabel } from "../utils/format";

export default function ProfilePage() {
  useDocumentTitle("My profile");
  const { user, logout, refreshUser, updateUsername } = useAuth();
  const { addToast } = useToast();
  const watchlist = useFetch("/users/watchlist");
  const items = watchlist.data?.results || [];
  const [username, setUsername] = useState(null);
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState("");

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setProfileError("");

    try {
      await updateUsername(username.trim());
      setUsername(null);
      addToast("Username updated", "success");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function removeFromWatchlist(anime) {
    try {
      await api.post(`/users/watchlist/${anime._id}`);
      addToast(`${anime.title} removed from your watchlist`, "info");
      watchlist.refetch();
      await refreshUser();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    }
  }

  return (
    <div className="profile-page">
      <section className="page-head">
        <div className="container">
          <h1>My profile</h1>
          <p>Your account details and the anime you saved for later.</p>
        </div>
      </section>

      <div className="container section profile-layout">
        <section className="panel profile-card">
          <div className="profile-card__head">
            <span className="avatar avatar--lg">
              {initials(user?.username || "?")}
            </span>
            <div>
              <h2>{user?.username}</h2>
              <p className="meta">
                {user?.role === "admin" ? "Administrator" : "Member"}
              </p>
            </div>
          </div>

          <dl className="facts">
            <div>
              <dt>Username</dt>
              <dd>{user?.username}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{user?.role === "admin" ? "Admin" : "User"}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{formatDate(user?.createdAt)}</dd>
            </div>
          </dl>

          {username !== null && (
            <form className="form" onSubmit={saveProfile}>
              <label className="field">
                <span>New username</span>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  minLength={3}
                  maxLength={24}
                  required
                  disabled={saving}
                />
                <small>Use 3–24 letters, numbers, dots, dashes, or underscores.</small>
              </label>
              {profileError && (
                <p className="form__error" role="alert">{profileError}</p>
              )}
              <div className="row-actions">
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={saving || username.trim() === user.username}
                >
                  {saving ? "Saving..." : "Save username"}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={saving}
                  onClick={() => setUsername(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="actions">
            {username === null && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setProfileError("");
                  setUsername(user.username);
                }}
              >
                Edit username
              </button>
            )}
            {user?.role === "admin" && (
              <Link to="/admin" className="btn btn--primary">
                Open admin page
              </Link>
            )}
            <button type="button" className="btn" onClick={logout}>
              Sign out
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="panel__head">
            <div>
              <h2>Watchlist</h2>
              <p className="meta">
                {items.length} {items.length === 1 ? "title" : "titles"} saved
              </p>
            </div>
          </div>

          {watchlist.loading ? (
            <Loading label="Loading watchlist..." />
          ) : watchlist.error ? (
            <ErrorState message={watchlist.error} onRetry={watchlist.refetch} />
          ) : items.length === 0 ? (
            <EmptyState
              title="Your watchlist is empty"
              message="Use the Add to list button on any anime to save it here."
              action={
                <Link to="/browse" className="btn btn--primary">
                  Browse anime
                </Link>
              }
            />
          ) : (
            <div className="anime-grid">
              {items.map((anime) => (
                <article key={anime._id} className="anime-card">
                  <Link
                    to={`/anime/${anime.slug}`}
                    className="anime-card__poster-link"
                  >
                    <Poster
                      src={anime.posterUrl}
                      title={anime.title}
                      className="anime-card__poster"
                    />
                  </Link>
                  <div className="anime-card__body">
                    <h3>
                      <Link to={`/anime/${anime.slug}`}>{anime.title}</Link>
                    </h3>
                    <p className="meta">
                      {[
                        anime.releaseYear,
                        anime.type,
                        statusLabel(anime.status),
                      ]
                        .filter(Boolean)
                        .join(" - ")}
                    </p>
                    <button
                      type="button"
                      className="btn btn--sm"
                      onClick={() => removeFromWatchlist(anime)}
                    >
                      Remove from list
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
