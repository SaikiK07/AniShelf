import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import api, { getErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import Modal from "./Modal";

const SAMPLE_MP4 =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
const SAMPLE_HLS = "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";

function dateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export default function EpisodeFormModal({
  open,
  onClose,
  animeId,
  episode,
  nextNumber = 1,
  onSaved,
}) {
  const { addToast } = useToast();
  const [form, setForm] = useState({
    season: "1",
    episodeNumber: String(nextNumber),
    title: "",
    synopsis: "",
    durationMinutes: "24",
    videoUrl: SAMPLE_MP4,
    thumbnailUrl: "",
    airedAt: "",
    filler: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    if (episode) {
      setForm({
        season: String(episode.season || 1),
        episodeNumber: String(episode.episodeNumber || 1),
        title: episode.title || "",
        synopsis: episode.synopsis || "",
        durationMinutes: String(episode.durationMinutes || 24),
        videoUrl: episode.videoUrl || "",
        thumbnailUrl: episode.thumbnailUrl || "",
        airedAt: dateInput(episode.airedAt),
        filler: Boolean(episode.filler),
      });
    } else {
      setForm({
        season: "1",
        episodeNumber: String(nextNumber),
        title: "",
        synopsis: "",
        durationMinutes: "24",
        videoUrl: SAMPLE_MP4,
        thumbnailUrl: "",
        airedAt: "",
        filler: false,
      });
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
      season: Number(form.season) || 1,
      episodeNumber: Number(form.episodeNumber) || 1,
      title: form.title.trim(),
      synopsis: form.synopsis.trim(),
      durationMinutes: Number(form.durationMinutes) || 24,
      videoUrl: form.videoUrl.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      airedAt: form.airedAt || null,
      filler: form.filler,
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
      eyebrow="Episodes"
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="episode-form"
            className="btn btn--primary"
            disabled={busy}
          >
            {busy ? <Loader2 size={16} className="spinner" /> : <Save size={16} />}
            {episode ? "Save changes" : "Add episode"}
          </button>
        </>
      }
    >
      <form id="episode-form" className="form" onSubmit={handleSubmit}>
        {error && <div className="form__error">{error}</div>}

        <div className="form__grid form__grid--3">
          <label className="field">
            <span>Season</span>
            <input
              type="number"
              min="1"
              value={form.season}
              onChange={(event) => update("season", event.target.value)}
            />
          </label>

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
          <span>Episode title *</span>
          <input
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="The Sword That Fell From the Sky"
            required
          />
        </label>

        <label className="field">
          <span>Synopsis</span>
          <textarea
            rows={3}
            value={form.synopsis}
            onChange={(event) => update("synopsis", event.target.value)}
            placeholder="What happens in this episode?"
          />
        </label>

        <label className="field">
          <span>Video URL</span>
          <input
            value={form.videoUrl}
            onChange={(event) => update("videoUrl", event.target.value)}
            placeholder="https://… .mp4 or .m3u8"
          />
          <small className="field__hint">
            Supports MP4 and HLS (.m3u8).{" "}
            <button
              type="button"
              className="link-button"
              onClick={() => update("videoUrl", SAMPLE_MP4)}
            >
              Use sample MP4
            </button>{" "}
            or{" "}
            <button
              type="button"
              className="link-button"
              onClick={() => update("videoUrl", SAMPLE_HLS)}
            >
              sample HLS
            </button>
            .
          </small>
        </label>

        <div className="form__grid form__grid--2">
          <label className="field">
            <span>Thumbnail URL</span>
            <input
              value={form.thumbnailUrl}
              onChange={(event) => update("thumbnailUrl", event.target.value)}
              placeholder="/banners/my-anime.svg"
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

        <label className="checkbox">
          <input
            type="checkbox"
            checked={form.filler}
            onChange={(event) => update("filler", event.target.checked)}
          />
          <span>
            <strong>Mark as filler</strong>
            <small>Filler episodes get a badge in the episode list.</small>
          </span>
        </label>
      </form>
    </Modal>
  );
}
