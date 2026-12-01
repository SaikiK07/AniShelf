import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { initials, timeAgo } from "../utils/format";
import { Spinner } from "./States";

function Avatar({ user, size = "md" }) {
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

export default function CommentSection({
  animeId,
  episodeId = null,
  heading = "Comments",
}) {
  const { user, isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const limit = 10;

  useEffect(() => {
    if (!animeId) return undefined;

    let active = true;
    const controller = new AbortController();
    const params = new URLSearchParams({ animeId, page: String(page), limit: String(limit) });
    if (episodeId) params.set("episodeId", episodeId);

    setLoading(true);
    setError("");

    api
      .get(`/comments?${params.toString()}`, { signal: controller.signal })
      .then(({ data }) => {
        if (!active) return;
        setComments((current) =>
          page === 1 ? data.results : [...current, ...data.results]
        );
        setTotal(data.total);
      })
      .catch((err) => {
        if (active && err?.code !== "ERR_CANCELED") {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [animeId, episodeId, page, reloadKey]);

  useEffect(() => {
    setPage(1);
    setComments([]);
  }, [animeId, episodeId]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = content.trim();

    if (!trimmed) return;

    if (!user) {
      addToast("Sign in to join the conversation", "info");
      navigate("/login");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/comments", {
        animeId,
        episodeId,
        content: trimmed,
      });
      setComments((current) => [data.comment, ...current]);
      setTotal((current) => current + 1);
      setContent("");
      addToast("Comment posted", "success");
    } catch (err) {
      addToast(getErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLike(comment) {
    if (!user) {
      addToast("Sign in to like comments", "info");
      navigate("/login");
      return;
    }

    try {
      const { data } = await api.post(`/comments/${comment._id}/like`);
      setComments((current) =>
        current.map((item) => {
          if (item._id !== comment._id) return item;
          const likes = data.liked
            ? [...(item.likes || []), user.id]
            : (item.likes || []).filter((id) => String(id) !== String(user.id));
          return { ...item, likes };
        })
      );
    } catch (err) {
      addToast(getErrorMessage(err), "error");
    }
  }

  async function handleDelete(comment) {
    if (!window.confirm("Delete this comment?")) return;

    try {
      await api.delete(`/comments/${comment._id}`);
      setComments((current) => current.filter((item) => item._id !== comment._id));
      setTotal((current) => Math.max(current - 1, 0));
      addToast("Comment deleted", "info");
    } catch (err) {
      addToast(getErrorMessage(err), "error");
    }
  }

  return (
    <section className="comments" id="comments">
      <div className="comments__head">
        <h2>
          <MessageCircle size={20} /> {heading}
          <span className="comments__count">{total}</span>
        </h2>
        <p>Be kind. Spoilers belong behind a warning.</p>
      </div>

      {user ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <Avatar user={user} />
          <div className="comment-form__main">
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Share your thoughts on this episode…"
              maxLength={1000}
              rows={3}
              required
            />
            <div className="comment-form__footer">
              <span>{content.length}/1000</span>
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={submitting || !content.trim()}
              >
                {submitting ? <Spinner size={15} /> : <Send size={15} />}
                Post comment
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="comment-login">
          <div>
            <strong>Join the conversation</strong>
            <p>Sign in to comment, like and track what you watch.</p>
          </div>
          <Link
            to={`/login?redirect=${encodeURIComponent(
              window.location.pathname + window.location.search
            )}`}
            className="btn btn--primary btn--sm"
          >
            Sign in
          </Link>
        </div>
      )}

      {loading && comments.length === 0 ? (
        <div className="comments__loading">
          <Spinner /> Loading comments…
        </div>
      ) : error ? (
        <div className="comments__error">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Retry
          </button>
        </div>
      ) : comments.length === 0 ? (
        <div className="comments__empty">
          <MessageCircle size={26} />
          <p>No comments yet. Start the discussion.</p>
        </div>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => {
            const liked = (comment.likes || []).some(
              (id) => String(id) === String(user?.id)
            );
            const canDelete =
              user && (isAdmin || String(comment.user?._id) === String(user.id));

            return (
              <article key={comment._id} className="comment">
                <Avatar user={comment.user} />
                <div className="comment__body">
                  <div className="comment__head">
                    <div className="comment__author">
                      <strong>{comment.user?.username || "Deleted user"}</strong>
                      {comment.user?.role === "admin" && (
                        <span className="tag tag--admin">
                          <ShieldCheck size={11} /> Admin
                        </span>
                      )}
                      {comment.episode && !episodeId && (
                        <span className="tag tag--episode">
                          EP {comment.episode.episodeNumber}
                        </span>
                      )}
                    </div>
                    <time dateTime={comment.createdAt}>
                      {timeAgo(comment.createdAt)}
                    </time>
                  </div>

                  <p className="comment__text">{comment.content}</p>

                  <div className="comment__actions">
                    <button
                      type="button"
                      className={`comment__like ${liked ? "is-liked" : ""}`}
                      onClick={() => handleLike(comment)}
                    >
                      <Heart size={14} fill={liked ? "currentColor" : "none"} />
                      {comment.likes?.length || 0}
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        className="comment__delete"
                        onClick={() => handleDelete(comment)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {comments.length < total && (
        <button
          type="button"
          className="btn btn--outline comments__more"
          onClick={() => setPage((current) => current + 1)}
          disabled={loading}
        >
          {loading ? <Spinner size={15} /> : null}
          Load more comments
        </button>
      )}
    </section>
  );
}
