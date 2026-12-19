import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import Modal from "./Modal";

const EMPTY = {
  title: "",
  synopsis: "",
  genres: "",
  releaseYear: "",
  status: "upcoming",
  type: "TV",
  studio: "",
  posterUrl: "",
  rating: "",
};

export default function AnimeFormModal({ open, onClose, anime, onSaved }) {
  const { addToast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    if (anime) {
      setForm({
        title: anime.title || "",
        synopsis: anime.synopsis || "",
        genres: (anime.genres || []).join(", "),
        releaseYear: anime.releaseYear ? String(anime.releaseYear) : "",
        status: anime.status || "upcoming",
        type: anime.type || "TV",
        studio: anime.studio || "",
        posterUrl: anime.posterUrl || "",
        rating: anime.rating ? String(anime.rating) : "",
      });
    } else {
      setForm(EMPTY);
    }

    setError("");
  }, [open, anime]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }

    const genres = form.genres
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (genres.length === 0) {
      setError("Add at least one genre");
      return;
    }

    const payload = {
      title: form.title.trim(),
      synopsis: form.synopsis.trim(),
      genres,
      releaseYear: form.releaseYear === "" ? "" : Number(form.releaseYear),
      status: form.status,
      type: form.type,
      studio: form.studio.trim(),
      posterUrl: form.posterUrl.trim(),
      rating: form.rating ? Number(form.rating) : 0,
    };

    setBusy(true);
    try {
      if (anime) {
        await api.put(`/anime/${anime._id}`, payload);
        addToast("Anime updated", "success");
      } else {
        await api.post("/anime", payload);
        addToast("Anime added", "success");
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={anime ? `Edit ${anime.title}` : "Add anime"}
      size="lg"
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="anime-form"
            className="btn btn--primary"
            disabled={busy}
          >
            {busy ? "Saving..." : anime ? "Save changes" : "Add anime"}
          </button>
        </>
      }
    >
      <form id="anime-form" className="form" onSubmit={handleSubmit}>
        {error && <div className="form__error">{error}</div>}

        <label className="field">
          <span>Title</span>
          <input
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Anime title"
            required
          />
        </label>

        <label className="field">
          <span>Genres (comma separated)</span>
          <input
            value={form.genres}
            onChange={(event) => update("genres", event.target.value)}
            placeholder="Action, Comedy"
            required
          />
        </label>

        <label className="field">
          <span>Synopsis</span>
          <textarea
            rows={4}
            value={form.synopsis}
            onChange={(event) => update("synopsis", event.target.value)}
            placeholder="Short description of the story"
          />
        </label>

        <div className="form__grid form__grid--3">
          <label className="field">
            <span>Release year</span>
            <input
              type="number"
              min="1900"
              max="2100"
              value={form.releaseYear}
              onChange={(event) => update("releaseYear", event.target.value)}
              placeholder="2025"
            />
          </label>

          <label className="field">
            <span>Status</span>
            <select
              value={form.status}
              onChange={(event) => update("status", event.target.value)}
            >
              <option value="airing">Airing</option>
              <option value="completed">Completed</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </label>

          <label className="field">
            <span>Type</span>
            <select
              value={form.type}
              onChange={(event) => update("type", event.target.value)}
            >
              <option value="TV">TV</option>
              <option value="Movie">Movie</option>
              <option value="OVA">OVA</option>
              <option value="ONA">ONA</option>
              <option value="Special">Special</option>
            </select>
          </label>
        </div>

        <div className="form__grid form__grid--2">
          <label className="field">
            <span>Studio</span>
            <input
              value={form.studio}
              onChange={(event) => update("studio", event.target.value)}
              placeholder="Studio name"
            />
          </label>

          <label className="field">
            <span>Rating (0 to 10)</span>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.rating}
              onChange={(event) => update("rating", event.target.value)}
              placeholder="8.0"
            />
          </label>
        </div>

        <label className="field">
          <span>Poster image URL</span>
          <input
            value={form.posterUrl}
            onChange={(event) => update("posterUrl", event.target.value)}
            placeholder="https://... (optional)"
          />
          <small className="muted">
            Leave blank to show the title initials instead.
          </small>
        </label>
      </form>
    </Modal>
  );
}
