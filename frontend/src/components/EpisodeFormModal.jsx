import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import Modal from "./Modal";

function dateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

const EMPTY = {
  episodeNumber: "1",
  title: "",
  durationMinutes: "24",
  videoUrl: "",
  thumbnailUrl: "",
  airedAt: "",
};

export default function EpisodeFormModal({
  open,
  onClose,
  animeId,
  episode,
  nextNumber = 1,
  onSaved,
}) {
  const { addToast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    if (episode) {
      setForm({
        episodeNumber: String(episode.episodeNumber || 1),
        title: episode.title || "",
        durationMinutes: String(episode.durationMinutes || 24),
        videoUrl: episode.videoUrl || "",
        thumbnailUrl: episode.thumbnailUrl || "",
        airedAt: dateInput(episode.airedAt),
      });
    } else {
      setForm({ ...EMPTY, episodeNumber: String(nextNumber) });
    }

    setError("");
  }, [open, episode, nextNumber]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Episode title is required");
      return;
    }

    const payload = {
      episodeNumber: Number(form.episodeNumber) || 1,
      title: form.title.trim(),
      durationMinutes: Number(form.durationMinutes) || 24,
      videoUrl: form.videoUrl.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      airedAt: form.airedAt || "",
    };

    setBusy(true);
    try {
      if (episode) {
        await api.put(`/episodes/${episode._id}`, payload);
        addToast("Episode updated", "success");
      } else {
        await api.post(`/anime/${animeId}/episodes`, payload);
        addToast("Episode added", "success");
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
      title={episode ? `Edit episode ${episode.episodeNumber}` : "Add episode"}
      size="lg"
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="episode-form"
            className="btn btn--primary"
            disabled={busy}
          >
            {busy ? "Saving..." : episode ? "Save changes" : "Add episode"}
          </button>
        </>
      }
    >
      <form id="episode-form" className="form" onSubmit={handleSubmit}>
        {error && <div className="form__error">{error}</div>}

        <div className="form__grid form__grid--2">
          <label className="field">
            <span>Episode number</span>
            <input
              type="number"
              min="1"
              value={form.episodeNumber}
              onChange={(event) => update("episodeNumber", event.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Duration (minutes)</span>
            <input
              type="number"
              min="1"
              value={form.durationMinutes}
              onChange={(event) => update("durationMinutes", event.target.value)}
            />
          </label>
        </div>

        <label className="field">
          <span>Episode title</span>
          <input
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="Episode title"
            required
          />
        </label>

        <label className="field">
          <span>Video URL</span>
          <input
            value={form.videoUrl}
            onChange={(event) => update("videoUrl", event.target.value)}
            placeholder="https://... .mp4 or YouTube link"
          />
          <small className="muted">
            Direct video links (.mp4) and YouTube links are supported.
          </small>
        </label>

        <div className="form__grid form__grid--2">
          <label className="field">
            <span>Thumbnail URL</span>
            <input
              value={form.thumbnailUrl}
              onChange={(event) => update("thumbnailUrl", event.target.value)}
              placeholder="https://... (optional)"
            />
          </label>

          <label className="field">
            <span>Air date</span>
            <input
              type="date"
              value={form.airedAt}
              onChange={(event) => update("airedAt", event.target.value)}
            />
          </label>
        </div>
      </form>
    </Modal>
  );
}
