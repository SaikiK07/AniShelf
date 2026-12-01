import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Bookmark,
  Clock3,
  Eye,
  History,
  KeyRound,
  Loader2,
  LogOut,
  Play,
  Save,
  Settings,
  Sparkles,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import Poster from "../components/Poster";
import { EmptyState, SkeletonRows, Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import {
  episodeLabel,
  formatDate,
  formatMinutes,
  initials,
  timeAgo,
} from "../utils/format";

const TABS = [
  { key: "continue", label: "Continue watching", icon: Clock3 },
  { key: "watchlist", label: "My list", icon: Bookmark },
  { key: "history", label: "History", icon: History },
  { key: "settings", label: "Settings", icon: Settings },
];

function ProfileAvatar({ user, size = "xl" }) {
  if (user?.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.username}
        className={`avatar avatar--${size}`}
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
    );
  }

  return (
    <span className={`avatar avatar--${size} avatar--fallback`}>
      {initials(user?.username || "?")}
    </span>
  );
}

export default function ProfilePage() {
  useDocumentTitle("My profile");
  const { user, logout, updateUser, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = TABS.some((item) => item.key === searchParams.get("tab"))
    ? searchParams.get("tab")
    : "continue";

  const stats = useFetch("/users/stats");
  const watchlist = useFetch("/users/watchlist");
  const continueWatching = useFetch("/users/continue-watching");
  const history = useFetch("/users/history");

  const [profileForm, setProfileForm] = useState({
    username: user?.username || "",
    bio: user?.bio || "",
    avatarUrl: user?.avatarUrl || "",
  });
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    if (!user) return;
    setProfileForm({
      username: user.username || "",
      bio: user.bio || "",
      avatarUrl: user.avatarUrl || "",
    });
  }, [user]);

  const statsData = stats.data || {
    watchlist: 0,
    episodesStarted: 0,
    episodesCompleted: 0,
    minutesWatched: 0,
  };

  const continueItems = continueWatching.data?.results || [];
  const watchlistItems = watchlist.data?.results || [];
  const historyItems = history.data?.results || [];

  const tabCounts = useMemo(
    () => ({
      continue: continueItems.length,
      watchlist: watchlistItems.length,
      history: historyItems.length,
    }),
    [continueItems.length, watchlistItems.length, historyItems.length]
  );

  function setTab(nextTab) {
    const next = new URLSearchParams(searchParams);
    next.set("tab", nextTab);
    setSearchParams(next, { replace: true });
  }

  async function removeHistory(animeId) {
    try {
      await api.delete(`/users/history/${animeId}`);
      addToast("Removed from watch history", "info");
      history.refetch();
      continueWatching.refetch();
      stats.refetch();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    }
  }

  async function removeFromWatchlist(anime) {
    try {
      await api.post(`/users/watchlist/${anime._id}`);
      addToast(`${anime.title} removed from My List`, "info");
      watchlist.refetch();
      stats.refetch();
      await refreshUser();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    }
  }

  async function handleProfileSave(event) {
    event.preventDefault();
    setProfileError("");
    setProfileBusy(true);

    try {
      const { data } = await api.put("/auth/me", {
        username: profileForm.username.trim(),
        bio: profileForm.bio,
        avatarUrl: profileForm.avatarUrl.trim(),
      });
      updateUser(data.user);
      addToast("Profile updated", "success");
    } catch (error) {
      setProfileError(getErrorMessage(error));
    } finally {
      setProfileBusy(false);
    }
  }

  async function handlePasswordSave(event) {
    event.preventDefault();
    setPasswordError("");

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirm) {
      setPasswordError("New passwords do not match");
      return;
    }

    setPasswordBusy(true);
    try {
      await api.put("/auth/password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: "", newPassword: "", confirm: "" });
      addToast("Password updated", "success");
    } catch (error) {
      setPasswordError(getErrorMessage(error));
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="profile-page">
      <section className="page-head page-head--compact">
        <div className="container">
          <span className="eyebrow">
            <UserIcon size={14} /> My account
          </span>
          <h1>Your shelf</h1>
          <p>Everything you are watching, saving and tracking in one place.</p>
        </div>
      </section>

      <div className="container profile-layout">
        <section className="profile-hero">
          <div className="profile-hero__identity">
            <ProfileAvatar user={user} />
            <div>
              <div className="profile-hero__name">
                <h2>{user?.username}</h2>
                <span className={`tag ${user?.role === "admin" ? "tag--admin" : "tag--soft"}`}>
                  {user?.role === "admin" ? "Admin" : "Member"}
                </span>
              </div>
              <p>{user?.email}</p>
              <p className="profile-hero__bio">
                {user?.bio || "No bio yet. Add one in Settings."}
              </p>
              <span className="profile-hero__joined">
                Joined {formatDate(user?.createdAt)}
              </span>
            </div>
          </div>

          <div className="profile-stats">
            <div>
              <strong>{statsData.watchlist}</strong>
              <span>In My List</span>
            </div>
            <div>
              <strong>{statsData.episodesStarted}</strong>
              <span>Episodes started</span>
            </div>
            <div>
              <strong>{statsData.episodesCompleted}</strong>
              <span>Completed</span>
            </div>
            <div>
              <strong>{formatMinutes(statsData.minutesWatched)}</strong>
              <span>Watched</span>
            </div>
          </div>
        </section>

        <div className="profile-tabs" role="tablist" aria-label="Profile sections">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`profile-tab ${tab === key ? "is-active" : ""}`}
              onClick={() => setTab(key)}
            >
              <Icon size={16} />
              {label}
              {tabCounts[key] !== undefined && (
                <span className="profile-tab__count">{tabCounts[key]}</span>
              )}
            </button>
          ))}
        </div>

        {tab === "continue" && (
          <section className="profile-panel">
            {continueWatching.loading ? (
              <SkeletonRows count={3} />
            ) : continueItems.length === 0 ? (
              <EmptyState
                icon="play"
                title="Nothing to continue"
                message="Start an episode and it will show up here so you can pick up where you left off."
                action={
                  <Link to="/browse" className="btn btn--primary">
                    <Sparkles size={15} /> Find something to watch
                  </Link>
                }
              />
            ) : (
              <div className="continue-grid">
                {continueItems.map((item) => (
                  <article key={item.episode._id} className="continue-item">
                    <Link
                      to={`/watch/${item.episode._id}`}
                      className="continue-item__thumb-wrap"
                    >
                      <Poster
                        src={
                          item.anime.bannerUrl ||
                          item.anime.posterUrl ||
                          item.episode.thumbnailUrl
                        }
                        title={item.anime.title}
                        className="continue-item__thumb"
                      />
                      <span className="continue-item__shade" />
                      <span className="continue-item__play">
                        <Play size={18} fill="currentColor" />
                      </span>
                      <span className="badge badge--episode">
                        {episodeLabel(item.episode)}
                      </span>
                    </Link>

                    <div className="continue-item__body">
                      <Link to={`/anime/${item.anime.slug}`}>
                        {item.anime.title}
                      </Link>
                      <small>{item.episode.title}</small>
                      <div className="progress">
                        <span style={{ width: `${item.percent || 0}%` }} />
                      </div>
                      <div className="continue-item__meta">
                        <span>{item.percent || 0}% watched</span>
                        <span>{timeAgo(item.updatedAt)}</span>
                      </div>
                      <div className="continue-item__actions">
                        <Link
                          to={`/watch/${item.episode._id}`}
                          className="btn btn--primary btn--sm"
                        >
                          <Play size={14} fill="currentColor" /> Resume
                        </Link>
                        <button
                          type="button"
                          className="icon-btn icon-btn--danger"
                          onClick={() => removeHistory(item.anime._id)}
                          aria-label="Remove from continue watching"
                          title="Remove"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "watchlist" && (
          <section className="profile-panel">
            {watchlist.loading ? (
              <SkeletonRows count={3} />
            ) : watchlistItems.length === 0 ? (
              <EmptyState
                icon="search"
                title="Your list is empty"
                message="Tap the bookmark on any anime to save it here."
                action={
                  <Link to="/browse" className="btn btn--primary">
                    Browse anime
                  </Link>
                }
              />
            ) : (
              <div className="watchlist-grid">
                {watchlistItems.map((anime) => (
                  <article key={anime._id} className="watchlist-item">
                    <Link
                      to={`/anime/${anime.slug}`}
                      className="watchlist-item__poster-wrap"
                    >
                      <Poster
                        src={anime.posterUrl}
                        title={anime.title}
                        className="watchlist-item__poster"
                      />
                      <span className="watchlist-item__play">
                        <Play size={18} fill="currentColor" />
                      </span>
                    </Link>
                    <div className="watchlist-item__body">
                      <Link to={`/anime/${anime.slug}`}>{anime.title}</Link>
                      <span>
                        {anime.releaseYear} • {anime.type} •{" "}
                        {anime.totalEpisodes || 0} EP
                      </span>
                      <button
                        type="button"
                        className="watchlist-item__remove"
                        onClick={() => removeFromWatchlist(anime)}
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "history" && (
          <section className="profile-panel">
            {history.loading ? (
              <SkeletonRows count={4} />
            ) : historyItems.length === 0 ? (
              <EmptyState
                icon="play"
                title="No watch history yet"
                message="Episodes you watch will appear here with your progress."
                action={
                  <Link to="/browse" className="btn btn--primary">
                    Start watching
                  </Link>
                }
              />
            ) : (
              <div className="history-list">
                {historyItems.map((entry) => (
                  <article key={entry.episode._id} className="history-item">
                    <Link
                      to={`/watch/${entry.episode._id}`}
                      className="history-item__poster-wrap"
                    >
                      <Poster
                        src={entry.anime.posterUrl}
                        title={entry.anime.title}
                        className="history-item__poster"
                      />
                      <span className="history-item__play">
                        <Play size={15} fill="currentColor" />
                      </span>
                    </Link>

                    <div className="history-item__body">
                      <div className="history-item__title">
                        <Link to={`/anime/${entry.anime.slug}`}>
                          {entry.anime.title}
                        </Link>
                        {entry.completed && (
                          <span className="tag tag--watched">Completed</span>
                        )}
                      </div>
                      <span className="history-item__episode">
                        {episodeLabel(entry.episode)} — {entry.episode.title}
                      </span>
                      <div className="progress progress--sm">
                        <span style={{ width: `${entry.percent || 0}%` }} />
                      </div>
                      <div className="history-item__meta">
                        <span>{entry.percent || 0}% watched</span>
                        <span>{timeAgo(entry.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="history-item__actions">
                      <Link
                        to={`/watch/${entry.episode._id}`}
                        className="btn btn--outline btn--sm"
                      >
                        <Play size={13} /> Resume
                      </Link>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        onClick={() => removeHistory(entry.anime._id)}
                        aria-label="Remove anime from history"
                        title="Remove"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === "settings" && (
          <section className="profile-panel settings-panel">
            <div className="settings-card">
              <div className="settings-card__head">
                <div>
                  <h2>Profile details</h2>
                  <p>Update how you appear across AniShelf.</p>
                </div>
                <UserIcon size={20} />
              </div>

              <form className="form" onSubmit={handleProfileSave}>
                {profileError && <div className="form__error">{profileError}</div>}

                <div className="form__grid form__grid--2">
                  <label className="field">
                    <span>Username</span>
                    <input
                      value={profileForm.username}
                      onChange={(event) =>
                        setProfileForm((current) => ({
                          ...current,
                          username: event.target.value,
                        }))
                      }
                      minLength={3}
                      maxLength={24}
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Avatar URL</span>
                    <input
                      value={profileForm.avatarUrl}
                      onChange={(event) =>
                        setProfileForm((current) => ({
                          ...current,
                          avatarUrl: event.target.value,
                        }))
                      }
                      placeholder="https://…"
                    />
                  </label>
                </div>

                <label className="field">
                  <span>Bio</span>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={profileForm.bio}
                    onChange={(event) =>
                      setProfileForm((current) => ({
                        ...current,
                        bio: event.target.value,
                      }))
                    }
                    placeholder="Tell the community what you love."
                  />
                  <small className="field__hint">
                    {profileForm.bio.length}/300 characters
                  </small>
                </label>

                <div className="form__actions">
                  <button type="submit" className="btn btn--primary" disabled={profileBusy}>
                    {profileBusy ? <Loader2 size={16} className="spinner" /> : <Save size={16} />}
                    Save profile
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => setTab("continue")}
                  >
                    Back to my shelf
                  </button>
                </div>
              </form>
            </div>

            <div className="settings-card">
              <div className="settings-card__head">
                <div>
                  <h2>Change password</h2>
                  <p>Use at least 6 characters.</p>
                </div>
                <KeyRound size={20} />
              </div>

              <form className="form" onSubmit={handlePasswordSave}>
                {passwordError && <div className="form__error">{passwordError}</div>}

                <label className="field">
                  <span>Current password</span>
                  <input
                    type="password"
                    value={passwordForm.currentPassword}
                    onChange={(event) =>
                      setPasswordForm((current) => ({
                        ...current,
                        currentPassword: event.target.value,
                      }))
                    }
                    autoComplete="current-password"
                    required
                  />
                </label>

                <div className="form__grid form__grid--2">
                  <label className="field">
                    <span>New password</span>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(event) =>
                        setPasswordForm((current) => ({
                          ...current,
                          newPassword: event.target.value,
                        }))
                      }
                      autoComplete="new-password"
                      minLength={6}
                      required
                    />
                  </label>

                  <label className="field">
                    <span>Confirm new password</span>
                    <input
                      type="password"
                      value={passwordForm.confirm}
                      onChange={(event) =>
                        setPasswordForm((current) => ({
                          ...current,
                          confirm: event.target.value,
                        }))
                      }
                      autoComplete="new-password"
                      required
                    />
                  </label>
                </div>

                <div className="form__actions">
                  <button type="submit" className="btn btn--primary" disabled={passwordBusy}>
                    {passwordBusy ? <Loader2 size={16} className="spinner" /> : <KeyRound size={16} />}
                    Update password
                  </button>
                </div>
              </form>
            </div>

            <div className="settings-card settings-card--danger">
              <div>
                <h2>Session</h2>
                <p>Sign out of this device. Your shelf stays safe.</p>
              </div>
              <button type="button" className="btn btn--danger" onClick={logout}>
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
