import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { initials, timeAgo } from "../utils/format";
import { Loading } from "./States";

export default function CommentSection({ animeId, heading = "Comments" }) {
  const { user, isAdmin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!animeId) return undefined;

    let active = true;
    const controller = new AbortController();

    setLoading(true);
    setError("");

    api
      .get("/comments", { params: { animeId }, signal: controller.signal })
      .then(({ data }) => {
        if (active) setComments(data.results || []);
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
  }, [animeId, reloadKey]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;

    if (!user) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/comments", {
        animeId,
        content: trimmed,
      });
      setComments((current) => [data.comment, ...current]);
      setContent("");
      addToast("Comment posted", "success");
    } catch (err) {
      addToast(getErrorMessage(err), "error");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(comment) {
    if (!window.confirm("Delete this comment?")) return;

    try {
      await api.delete(`/comments/${comment._id}`);
      setComments((current) =>
        current.filter((item) => item._id !== comment._id)
      );
      addToast("Comment deleted", "info");
    } catch (err) {
      addToast(getErrorMessage(err), "error");
    }
  }

  return (
    <section className="comments" id="comments">
      <h2>
        {heading}
        <span className="count-badge">{comments.length}</span>
      </h2>

      {user ? (
        <form className="comment-form" onSubmit={handleSubmit}>
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder={`Write a comment as ${user.username}`}
            maxLength={1000}
            rows={3}
            required
          />
          <div className="comment-form__footer">
            <span className="meta">{content.length}/1000</span>
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={submitting || !content.trim()}
            >
              {submitting ? "Posting..." : "Post comment"}
            </button>
          </div>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login">Sign in</Link> to leave a comment.
        </p>
      )}

      {loading ? (
        <Loading label="Loading comments..." />
      ) : error ? (
        <div className="inline-error">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Try again
          </button>
        </div>
      ) : comments.length === 0 ? (
        <p className="muted">No comments yet.</p>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => {
            const canDelete =
              user &&
              (isAdmin || String(comment.user?._id) === String(user.id));

            return (
              <article key={comment._id} className="comment">
                <div className="comment__head">
                  <span className="avatar avatar--sm">
                    {initials(comment.user?.username || "?")}
                  </span>
                  <strong>{comment.user?.username || "Deleted user"}</strong>
                  {comment.user?.role === "admin" && (
                    <span className="badge badge--admin">Admin</span>
                  )}
                  <span className="meta">{timeAgo(comment.createdAt)}</span>
                  {canDelete && (
                    <button
                      type="button"
                      className="link-btn link-btn--danger comment__delete"
                      onClick={() => handleDelete(comment)}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="comment__text">{comment.content}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
