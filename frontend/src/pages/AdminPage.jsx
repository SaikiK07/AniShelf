import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Eye,
  Film,
  MessageSquare,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
  ShieldOff,
  Trash2,
  Users,
} from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import AnimeFormModal from "../components/AnimeFormModal";
import EpisodeFormModal from "../components/EpisodeFormModal";
import Poster from "../components/Poster";
import { EmptyState, SkeletonRows, Spinner } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import {
  formatDate,
  formatViews,
  initials,
  timeAgo,
} from "../utils/format";

const TABS = [
  { key: "anime", label: "Anime", icon: Film },
  { key: "episodes", label: "Episodes", icon: BarChart3 },
  { key: "users", label: "Users", icon: Users },
  { key: "comments", label: "Comments", icon: MessageSquare },
];

function UserCell({ user, avatarUrl }) {
  return (
    <div className="admin-user-cell">
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="avatar avatar--xs" />
      ) : (
        <span className="avatar avatar--xs avatar--fallback">
          {initials(user)}
        </span>
      )}
      <span>{user}</span>
    </div>
  );
}

export default function AdminPage() {
  useDocumentTitle("Admin dashboard");
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();

  const stats = useFetch("/admin/stats");
  const animeList = useFetch("/anime?limit=100&sort=latest");
  const users = useFetch("/admin/users");
  const comments = useFetch("/admin/comments");

  const [tab, setTab] = useState("anime");
  const [animeModalOpen, setAnimeModalOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState(null);
  const [selectedAnimeId, setSelectedAnimeId] = useState("");
  const [episodeModalOpen, setEpisodeModalOpen] = useState(false);
  const [editingEpisode, setEditingEpisode] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const animeItems = animeList.data?.results || [];
  const selectedAnime = animeItems.find((anime) => anime._id === selectedAnimeId);

  const episodes = useFetch(
    selectedAnimeId ? `/anime/${selectedAnimeId}/episodes` : null,
    [selectedAnimeId]
  );
  const episodeItems = episodes.data?.results || [];

  const nextEpisodeNumber = useMemo(
    () =>
      episodeItems.reduce(
        (max, episode) => Math.max(max, episode.episodeNumber || 0),
        0
      ) + 1,
    [episodeItems]
  );

  useEffect(() => {
    if (!selectedAnimeId && animeItems.length > 0) {
      setSelectedAnimeId(animeItems[0]._id);
    }
  }, [animeItems, selectedAnimeId]);

  const statCards = [
    {
      label: "Anime titles",
      value: stats.data?.anime ?? "—",
      icon: Film,
      tone: "violet",
    },
    {
      label: "Episodes",
      value: stats.data?.episodes ?? "—",
      icon: BarChart3,
      tone: "cyan",
    },
    {
      label: "Users",
      value: stats.data?.users ?? "—",
      icon: Users,
      tone: "green",
    },
    {
      label: "Comments",
      value: stats.data?.comments ?? "—",
      icon: MessageSquare,
      tone: "pink",
    },
    {
      label: "Total views",
      value: formatViews(stats.data?.views || 0),
      icon: Eye,
      tone: "amber",
    },
  ];

  function refreshCatalog() {
    animeList.refetch();
    stats.refetch();
  }

  function refreshEpisodes() {
    episodes.refetch();
    animeList.refetch();
    stats.refetch();
  }

  async function deleteAnime(anime) {
    if (
      !window.confirm(
        `Delete "${anime.title}" and all of its episodes and comments?`
      )
    ) {
      return;
    }

    setBusyId(anime._id);
    try {
      await api.delete(`/anime/${anime._id}`);
      addToast("Anime deleted", "info");
      refreshCatalog();
      if (selectedAnimeId === anime._id) setSelectedAnimeId("");
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteEpisode(episode) {
    if (!window.confirm(`Delete episode ${episode.episodeNumber}?`)) return;

    setBusyId(episode._id);
    try {
      await api.delete(`/episodes/${episode._id}`);
      addToast("Episode deleted", "info");
      refreshEpisodes();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleRole(target) {
    const nextRole = target.role === "admin" ? "user" : "admin";
    setBusyId(target._id);
    try {
      await api.patch(`/admin/users/${target._id}/role`, { role: nextRole });
      addToast(`${target.username} is now ${nextRole}`, "success");
      users.refetch();
      stats.refetch();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteUser(target) {
    if (!window.confirm(`Delete user "${target.username}"?`)) return;

    setBusyId(target._id);
    try {
      await api.delete(`/admin/users/${target._id}`);
      addToast("User deleted", "info");
      users.refetch();
      stats.refetch();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteComment(comment) {
    if (!window.confirm("Delete this comment?")) return;

    setBusyId(comment._id);
    try {
      await api.delete(`/admin/comments/${comment._id}`);
      addToast("Comment deleted", "info");
      comments.refetch();
      stats.refetch();
    } catch (error) {
      addToast(getErrorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-page">
      <section className="page-head page-head--compact">
        <div className="container admin-head">
          <div>
            <span className="eyebrow">
              <Shield size={14} /> Admin
            </span>
            <h1>Dashboard</h1>
            <p>Manage the catalog, episodes, users and community activity.</p>
          </div>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => {
              stats.refetch();
              animeList.refetch();
              users.refetch();
              comments.refetch();
            }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </section>

      <div className="container admin-content">
        <div className="admin-stats">
          {statCards.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className={`admin-stat admin-stat--${tone}`}>
              <span className="admin-stat__icon">
                <Icon size={19} />
              </span>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="admin-glance">
          <div className="admin-glance__card">
            <div className="admin-glance__head">
              <h2>Top performing</h2>
              <Link to="/browse?sort=popular">View catalog</Link>
            </div>
            {(stats.data?.topAnime || []).map((anime, index) => (
              <Link
                key={anime._id}
                to={`/anime/${anime.slug}`}
                className="admin-top-item"
              >
                <span className="admin-top-item__rank">{index + 1}</span>
                <Poster
                  src={anime.posterUrl}
                  title={anime.title}
                  className="admin-top-item__poster"
                />
                <span className="admin-top-item__text">
                  <strong>{anime.title}</strong>
                  <small>
                    {formatViews(anime.views)} views • {anime.rating?.toFixed(1)}
                  </small>
                </span>
              </Link>
            ))}
          </div>

          <div className="admin-glance__card">
            <div className="admin-glance__head">
              <h2>Recent comments</h2>
              <span>{stats.data?.comments || 0} total</span>
            </div>
            {(stats.data?.recentComments || []).map((comment) => (
              <div key={comment._id} className="admin-recent-comment">
                <UserCell
                  user={comment.user?.username || "Deleted user"}
                  avatarUrl={comment.user?.avatarUrl}
                />
                <p>{comment.content}</p>
                <small>
                  {comment.anime?.title} • {timeAgo(comment.createdAt)}
                </small>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-tabs" role="tablist" aria-label="Admin sections">
          {TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              className={`admin-tab ${tab === key ? "is-active" : ""}`}
              onClick={() => setTab(key)}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {tab === "anime" && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div>
                <h2>Catalog</h2>
                <p>{animeItems.length} titles in the database.</p>
              </div>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  setEditingAnime(null);
                  setAnimeModalOpen(true);
                }}
              >
                <Plus size={15} /> Add anime
              </button>
            </div>

            {animeList.loading ? (
              <SkeletonRows count={5} />
            ) : animeItems.length === 0 ? (
              <EmptyState
                title="Catalog is empty"
                message="Create your first anime to get started."
                action={
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => {
                      setEditingAnime(null);
                      setAnimeModalOpen(true);
                    }}
                  >
                    <Plus size={15} /> Add anime
                  </button>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Status</th>
                      <th>Type</th>
                      <th>Year</th>
                      <th>EPs</th>
                      <th>Views</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {animeItems.map((anime) => (
                      <tr key={anime._id}>
                        <td>
                          <div className="admin-title-cell">
                            <Poster
                              src={anime.posterUrl}
                              title={anime.title}
                              className="admin-title-cell__poster"
                            />
                            <div>
                              <Link to={`/anime/${anime.slug}`}>
                                {anime.title}
                              </Link>
                              <small>
                                {(anime.genres || []).slice(0, 3).join(", ")}
                              </small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`tag tag--${anime.status}`}>
                            {anime.status}
                          </span>
                        </td>
                        <td>{anime.type}</td>
                        <td>{anime.releaseYear || "—"}</td>
                        <td>{anime.totalEpisodes || 0}</td>
                        <td>{formatViews(anime.views)}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => {
                                setEditingAnime(anime);
                                setAnimeModalOpen(true);
                              }}
                              aria-label={`Edit ${anime.title}`}
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--danger"
                              onClick={() => deleteAnime(anime)}
                              disabled={busyId === anime._id}
                              aria-label={`Delete ${anime.title}`}
                              title="Delete"
                            >
                              {busyId === anime._id ? (
                                <Spinner size={14} />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "episodes" && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div>
                <h2>Episodes</h2>
                <p>Manage the episode list for any title.</p>
              </div>
              <div className="admin-toolbar__actions">
                <select
                  value={selectedAnimeId}
                  onChange={(event) => setSelectedAnimeId(event.target.value)}
                  className="admin-select"
                  aria-label="Select anime"
                >
                  <option value="">Select anime…</option>
                  {animeItems.map((anime) => (
                    <option key={anime._id} value={anime._id}>
                      {anime.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={!selectedAnimeId}
                  onClick={() => {
                    setEditingEpisode(null);
                    setEpisodeModalOpen(true);
                  }}
                >
                  <Plus size={15} /> Add episode
                </button>
              </div>
            </div>

            {!selectedAnimeId ? (
              <EmptyState
                title="Select an anime"
                message="Choose a title above to manage its episodes."
              />
            ) : episodes.loading ? (
              <SkeletonRows count={5} />
            ) : episodeItems.length === 0 ? (
              <EmptyState
                title={`${selectedAnime?.title || "This anime"} has no episodes`}
                message="Add the first episode to make it streamable."
                action={
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => {
                      setEditingEpisode(null);
                      setEpisodeModalOpen(true);
                    }}
                  >
                    <Plus size={15} /> Add episode
                  </button>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Episode title</th>
                      <th>Duration</th>
                      <th>Air date</th>
                      <th>Views</th>
                      <th>Source</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {episodeItems.map((episode) => (
                      <tr key={episode._id}>
                        <td>
                          <span className="admin-ep-number">
                            S{episode.season} E{episode.episodeNumber}
                          </span>
                        </td>
                        <td>
                          <div className="admin-ep-title">
                            <strong>{episode.title}</strong>
                            {episode.filler && (
                              <span className="tag tag--filler">Filler</span>
                            )}
                          </div>
                        </td>
                        <td>{episode.durationMinutes || 24}m</td>
                        <td>{formatDate(episode.airedAt)}</td>
                        <td>{formatViews(episode.views)}</td>
                        <td>
                          <span className="admin-source">
                            {episode.videoUrl?.includes(".m3u8")
                              ? "HLS"
                              : episode.videoUrl
                              ? "MP4"
                              : "None"}
                          </span>
                        </td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => {
                                setEditingEpisode(episode);
                                setEpisodeModalOpen(true);
                              }}
                              aria-label={`Edit episode ${episode.episodeNumber}`}
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--danger"
                              onClick={() => deleteEpisode(episode)}
                              disabled={busyId === episode._id}
                              aria-label={`Delete episode ${episode.episodeNumber}`}
                              title="Delete"
                            >
                              {busyId === episode._id ? (
                                <Spinner size={14} />
                              ) : (
                                <Trash2 size={15} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "users" && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div>
                <h2>Users</h2>
                <p>{users.data?.results?.length || 0} registered accounts.</p>
              </div>
            </div>

            {users.loading ? (
              <SkeletonRows count={5} />
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Watchlist</th>
                      <th>History</th>
                      <th>Joined</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {(users.data?.results || []).map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div className="admin-title-cell">
                            {item.avatarUrl ? (
                              <img
                                src={item.avatarUrl}
                                alt=""
                                className="avatar avatar--xs"
                              />
                            ) : (
                              <span className="avatar avatar--xs avatar--fallback">
                                {initials(item.username)}
                              </span>
                            )}
                            <div>
                              <strong>{item.username}</strong>
                              <small>{item.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`tag ${
                              item.role === "admin" ? "tag--admin" : "tag--soft"
                            }`}
                          >
                            {item.role}
                          </span>
                        </td>
                        <td>{item.watchlistCount}</td>
                        <td>{item.historyCount}</td>
                        <td>{formatDate(item.createdAt)}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => toggleRole(item)}
                              disabled={
                                busyId === item._id ||
                                String(item._id) === String(currentUser?.id)
                              }
                              aria-label={`Make ${item.username} ${
                                item.role === "admin" ? "user" : "admin"
                              }`}
                              title={
                                item.role === "admin"
                                  ? "Remove admin"
                                  : "Make admin"
                              }
                            >
                              {item.role === "admin" ? (
                                <ShieldOff size={15} />
                              ) : (
                                <Shield size={15} />
                              )}
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn--danger"
                              onClick={() => deleteUser(item)}
                              disabled={
                                busyId === item._id ||
                                String(item._id) === String(currentUser?.id)
                              }
                              aria-label={`Delete ${item.username}`}
                              title="Delete user"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "comments" && (
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div>
                <h2>Community comments</h2>
                <p>Latest 100 comments across the catalog.</p>
              </div>
            </div>

            {comments.loading ? (
              <SkeletonRows count={5} />
            ) : (comments.data?.results || []).length === 0 ? (
              <EmptyState
                title="No comments yet"
                message="Community discussion will appear here."
              />
            ) : (
              <div className="admin-comments">
                {(comments.data?.results || []).map((comment) => (
                  <article key={comment._id} className="admin-comment">
                    <div className="admin-comment__head">
                      <UserCell
                        user={comment.user?.username || "Deleted user"}
                        avatarUrl={comment.user?.avatarUrl}
                      />
                      <span>
                        {comment.anime?.title || "Unknown anime"}
                        {comment.episode
                          ? ` • S${comment.episode.season} E${comment.episode.episodeNumber}`
                          : ""}
                      </span>
                      <time>{timeAgo(comment.createdAt)}</time>
                    </div>
                    <p>{comment.content}</p>
                    <div className="admin-comment__actions">
                      {comment.anime?.slug && (
                        <Link
                          to={`/anime/${comment.anime.slug}`}
                          className="btn btn--ghost btn--sm"
                        >
                          View anime
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        onClick={() => deleteComment(comment)}
                        disabled={busyId === comment._id}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <AnimeFormModal
        open={animeModalOpen}
        anime={editingAnime}
        onClose={() => {
          setAnimeModalOpen(false);
          setEditingAnime(null);
        }}
        onSaved={refreshCatalog}
      />

      <EpisodeFormModal
        open={episodeModalOpen}
        animeId={selectedAnimeId}
        episode={editingEpisode}
        nextNumber={nextEpisodeNumber}
        onClose={() => {
          setEpisodeModalOpen(false);
          setEditingEpisode(null);
        }}
        onSaved={refreshEpisodes}
      />
    </div>
  );
}
