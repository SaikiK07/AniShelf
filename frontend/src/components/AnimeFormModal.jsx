import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import Modal from "./Modal";

const EMPTY = {
  title: "",
  altTitles: "",
  synopsis: "",
  genres: "",
  releaseYear: "",
  season: "",
  status: "upcoming",
  type: "TV",
  studio: "",
  posterUrl: "/posters/default.svg",
  bannerUrl: "/banners/default.svg",
  trailerUrl: "",
  rating: "",
  featured: false,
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
        altTitles: (anime.altTitles || []).join(", "),
        synopsis: anime.synopsis || "",
        genres: (anime.genres || []).join(", "),
        releaseYear: anime.releaseYear ? String(anime.releaseYear) : "",
        season: anime.season || "",
        status: anime.status || "upcoming",
        type: anime.type || "TV",
        studio: anime.studio || "",
        posterUrl: anime.posterUrl || "/posters/default.svg",
        bannerUrl: anime.bannerUrl || "/banners/default.svg",
        trailerUrl: anime.trailerUrl || "",
        rating: anime.rating ? String(anime.rating) : "",
        featured: Boolean(anime.featured),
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

    if (!form.genres.trim()) {
      setError("Add at least one genre (comma separated)");
      return;
    }

    const payload = {
      title: form.title.trim(),
      altTitles: form.altTitles
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      synopsis: form.synopsis.trim(),
      genres: form.genres
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      releaseYear: form.releaseYear ? Number(form.releaseYear) : undefined,
      season: form.season.trim(),
      status: form.status,
      type: form.type,
      studio: form.studio.trim(),
      posterUrl: form.posterUrl.trim(),
      bannerUrl: form.bannerUrl.trim(),
      trailerUrl: form.trailerUrl.trim(),
      rating: form.rating ? Number(form.rating) : 0,
      featured: form.featured,
    };

    setBusy(true);
    try {
      if (anime) {
        await api.put(`/anime/${anime._id}`, payload);
        addToast("Anime updated", "success");
      } else {
        await api.post("/anime", payload);
        addToast("Anime created", "success");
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
      title={anime ? `Edit ${anime.title}` : "Add new anime"}
      eyebrow="Catalog"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="anime-form"
            className="btn btn--primary"
            disabled={busy}
          >
            {busy ? <Loader2 size={16} className="spinner" /> : <Save size={16} />}
            {anime ? "Save changes" : "Create anime"}
          </button>
        </>
      }
    >
      <form id="anime-form" className="form" onSubmit={handleSubmit}>
        {error && <div className="form__error">{error}</div>}

        <div className="form__grid form__grid--2">
          <label className="field">
            <span>Title *</span>
            <input
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
              placeholder="Celestial Blade Chronicles"
              required
            />
          </label>

          <label className="field">
            <span>Alt titles</span>
            <input
              value={form.altTitles}
              onChange={(event) => update("altTitles", event.target.value)}
              placeholder="Tenkyuu no Ken, Sky Blade"
            />
          </label>
        </div>

        <label className="field">
          <span>Synopsis</span>
          <textarea
            rows={4}
            value={form.synopsis}
            onChange={(event) => update("synopsis", event.target.value)}
            placeholder="What is this story about?"
          />
        </label>

        <label className="field">
          <span>Genres * (comma separated)</span>
          <input
            value={form.genres}
            onChange={(event) => update("genres", event.target.value)}
            placeholder="Action, Adventure, Fantasy"
            required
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
            <span>Season</span>
            <input
              value={form.season}
              onChange={(event) => update("season", event.target.value)}
              placeholder="Fall 2025"
            />
          </label>

          <label className="field">
            <span>Rating (0–10)</span>
            <input
              type="number"
              min="0"
              max="10"
              step="0.1"
              value={form.rating}
              onChange={(event) => update("rating", event.target.value)}
              placeholder="8.5"
            />
          </label>
        </div>

        <div className="form__grid form__grid--3">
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

          <label className="field">
            <span>Studio</span>
            <input
              value={form.studio}
              onChange={(event) => update("studio", event.target.value)}
              placeholder="Studio Lumen"
            />
          </label>
        </div>

        <div className="form__grid form__grid--2">
          <label className="field">
            <span>Poster URL</span>
            <input
              value={form.posterUrl}
              onChange={(event) => update("posterUrl", event.target.value)}
              placeholder="/posters/my-anime.svg or https://…"
            />
          </label>

          <label className="field">
            <span>Banner URL</span>
            <input
              value={form.bannerUrl}
              onChange={(event) => update("bannerUrl", event.target.value)}
              placeholder="/banners/my-anime.svg or https://…"
            />
          </label>
        </div>

        <label className="field">
          <span>Trailer URL</span>
          <input
            value={form.trailerUrl}
            onChange={(event) => update("trailerUrl", event.target.value)}
            placeholder="https://…"
          />
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(event) => update("featured", event.target.checked)}
          />
          <span>
            <strong>Feature on the homepage</strong>
            <small>Featured anime appear in the hero carousel.</small>
          </span>
        </label>

        <p className="form__hint">
          Tip: generated demo artwork lives at <code>/posters/&lt;slug&gt;.svg</code>{" "}
          and <code>/banners/&lt;slug&gt;.svg</code>. You can also paste any image
          URL.
        </p>
      </form>
    </Modal>
  );
}
