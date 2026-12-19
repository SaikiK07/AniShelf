import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import AnimeFormModal from "../components/AnimeFormModal";
import EpisodeFormModal from "../components/EpisodeFormModal";
import Poster from "../components/Poster";
import { EmptyState, ErrorState, Loading } from "../components/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDocumentTitle from "../hooks/useDocumentTitle";
import useFetch from "../hooks/useFetch";
import { formatDate, statusLabel, timeAgo } from "../utils/format";

const TABS = [
  { key: "anime", label: "Anime" },
  { key: "episodes", label: "Episodes" },
  { key: "users", label: "Users" },
  { key: "comments", label: "Comments" },
];

function videoType(url) {
  if (!url) return "None";
  if (/youtu\.?be|youtube\.com/i.test(url)) return "YouTube";
  return "Video link";
}

export default function AdminPage() {
  useDocumentTitle("Admin");
  const { user: currentUser } = useAuth();
  const { addToast } = useToast();

  const stats = useFetch("/admin/stats");
  const animeList = useFetch("/anime");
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

  useEffect(() => {
    if (!selectedAnimeId && animeItems.length > 0) {
      setSelectedAnimeId(animeItems[0]._id);
    }
  }, [animeItems, selectedAnimeId]);

  const nextEpisodeNumber = useMemo(
    () =>
      episodeItems.reduce(
        (max, episode) => Math.max(max, episode.episodeNumber || 0),
        0
      ) + 1,
    [episodeItems]
  );

  function refreshCatalog() {
    animeList.refetch();
    stats.refetch();
  }

  function refreshEpisodes() {
    episodes.refetch();
    animeList.refetch();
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
      stats.refetch();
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

  const statCards = [
    { label: "Anime titles", value: stats.data?.anime },
    { label: "Episodes", value: stats.data?.episodes },
    { label: "Users", value: stats.data?.users },
    { label: "Comments", value: stats.data?.comments },
  ];

  return (
    <div className="admin-page">
      <section className="page-head">
        <div className="container">
          <h1>Admin</h1>
          <p>Manage anime, episodes, users and comments.</p>
        </div>
      </section>

      <div className="container section">
        <div className="stats-row">
          {statCards.map((card) => (
            <div key={card.label} className="stat-card">
              <strong>{card.value ?? "-"}</strong>
              <span>{card.label}</span>
            </div>
          ))}
        </div>

        <div className="tabs" role="tablist" aria-label="Admin sections">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={tab === item.key}
              className={`tab ${tab === item.key ? "is-active" : ""}`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "anime" && (
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>Anime</h2>
                <p className="meta">{animeItems.length} titles in the catalog.</p>
              </div>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setEditingAnime(null);
                  setAnimeModalOpen(true);
                }}
              >
                Add anime
              </button>
            </div>

            {animeList.loading ? (
              <Loading label="Loading anime..." />
            ) : animeList.error ? (
              <ErrorState message={animeList.error} onRetry={animeList.refetch} />
            ) : animeItems.length === 0 ? (
              <EmptyState
                title="No anime yet"
                message="Add the first title to start building the catalog."
                action={
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => {
                      setEditingAnime(null);
                      setAnimeModalOpen(true);
                    }}
                  >
                    Add anime
                  </button>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Status</th>
                      <th>Type</th>
                      <th>Year</th>
                      <th>Episodes</th>
                      <th>Rating</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {animeItems.map((anime) => (
                      <tr key={anime._id}>
                        <td>
                          <div className="title-cell">
                            <Poster
                              src={anime.posterUrl}
                              title={anime.title}
                              className="title-cell__poster"
                            />
                            <div>
                              <Link to={`/anime/${anime.slug}`}>
                                {anime.title}
                              </Link>
                              <span className="meta">
                                {(anime.genres || []).join(", ")}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>{statusLabel(anime.status)}</td>
                        <td>{anime.type}</td>
                        <td>{anime.releaseYear || "-"}</td>
                        <td>{anime.totalEpisodes || 0}</td>
                        <td>
                          {anime.rating > 0 ? anime.rating.toFixed(1) : "-"}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn btn--sm"
                              onClick={() => {
                                setEditingAnime(anime);
                                setAnimeModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn--sm btn--danger"
                              onClick={() => deleteAnime(anime)}
                              disabled={busyId === anime._id}
                            >
                              {busyId === anime._id ? "Deleting..." : "Delete"}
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
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>Episodes</h2>
                <p className="meta">Choose an anime to manage its episodes.</p>
              </div>
              <div className="row-actions">
                <select
                  value={selectedAnimeId}
                  onChange={(event) => setSelectedAnimeId(event.target.value)}
                  aria-label="Select anime"
                >
                  <option value="">Select anime...</option>
                  {animeItems.map((anime) => (
                    <option key={anime._id} value={anime._id}>
                      {anime.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!selectedAnimeId}
                  onClick={() => {
                    setEditingEpisode(null);
                    setEpisodeModalOpen(true);
                  }}
                >
                  Add episode
                </button>
              </div>
            </div>

            {!selectedAnimeId ? (
              <EmptyState
                title="No anime selected"
                message="Add an anime first, then choose it here to manage episodes."
              />
            ) : episodes.loading ? (
              <Loading label="Loading episodes..." />
            ) : episodes.error ? (
              <ErrorState message={episodes.error} onRetry={episodes.refetch} />
            ) : episodeItems.length === 0 ? (
              <EmptyState
                title={`${selectedAnime?.title || "This anime"} has no episodes`}
                message="Add the first episode so it can be watched."
                action={
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => {
                      setEditingEpisode(null);
                      setEpisodeModalOpen(true);
                    }}
                  >
                    Add episode
                  </button>
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Duration</th>
                      <th>Air date</th>
                      <th>Video source</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {episodeItems.map((episode) => (
                      <tr key={episode._id}>
                        <td>{episode.episodeNumber}</td>
                        <td>{episode.title}</td>
                        <td>{episode.durationMinutes || 24} min</td>
                        <td>{episode.airedAt ? formatDate(episode.airedAt) : "-"}</td>
                        <td>{videoType(episode.videoUrl)}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn btn--sm"
                              onClick={() => {
                                setEditingEpisode(episode);
                                setEpisodeModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn--sm btn--danger"
                              onClick={() => deleteEpisode(episode)}
                              disabled={busyId === episode._id}
                            >
                              {busyId === episode._id ? "Deleting..." : "Delete"}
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
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>Users</h2>
                <p className="meta">
                  {users.data?.results?.length || 0} registered accounts.
                </p>
              </div>
            </div>

            {users.loading ? (
              <Loading label="Loading users..." />
            ) : users.error ? (
              <ErrorState message={users.error} onRetry={users.refetch} />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Watchlist</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(users.data?.results || []).map((item) => {
                      const isSelf =
                        String(item._id) === String(currentUser?.id);
                      return (
                        <tr key={item._id}>
                          <td>{item.username}</td>
                          <td>{item.email}</td>
                          <td>
                            <span className="tag">
                              {item.role === "admin" ? "Admin" : "User"}
                            </span>
                          </td>
                          <td>{item.watchlistCount}</td>
                          <td>{formatDate(item.createdAt)}</td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className="btn btn--sm"
                                onClick={() => toggleRole(item)}
                                disabled={isSelf || busyId === item._id}
                              >
                                {item.role === "admin"
                                  ? "Make user"
                                  : "Make admin"}
                              </button>
                              <button
                                type="button"
                                className="btn btn--sm btn--danger"
                                onClick={() => deleteUser(item)}
                                disabled={isSelf || busyId === item._id}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {tab === "comments" && (
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>Comments</h2>
                <p className="meta">Latest 100 comments from the site.</p>
              </div>
            </div>

            {comments.loading ? (
              <Loading label="Loading comments..." />
            ) : comments.error ? (
              <ErrorState message={comments.error} onRetry={comments.refetch} />
            ) : (comments.data?.results || []).length === 0 ? (
              <EmptyState
                title="No comments yet"
                message="Comments posted on anime pages will appear here."
              />
            ) : (
              <div className="admin-comments">
                {(comments.data?.results || []).map((comment) => (
                  <article key={comment._id} className="admin-comment">
                    <div className="admin-comment__head">
                      <strong>{comment.user?.username || "Deleted user"}</strong>
                      <span className="meta">
                        on {comment.anime?.title || "Unknown anime"} -{" "}
                        {timeAgo(comment.createdAt)}
                      </span>
                    </div>
                    <p>{comment.content}</p>
                    <div className="row-actions">
                      {comment.anime?.slug && (
                        <Link
                          to={`/anime/${comment.anime.slug}`}
                          className="btn btn--sm"
                        >
                          View anime
                        </Link>
                      )}
                      <button
                        type="button"
                        className="btn btn--sm btn--danger"
                        onClick={() => deleteComment(comment)}
                        disabled={busyId === comment._id}
                      >
                        Delete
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
