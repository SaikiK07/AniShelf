import { useEffect, useState } from "react";

// Pulls the 11-character video id out of common YouTube links:
// youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, /shorts/ID, /live/ID
function getYouTubeId(url) {
  if (!url) return null;

  try {
    // Allow pasted links without "https://" in front.
    const text = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const parsed = new URL(text);
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com"
    ) {
      if (parsed.pathname === "/watch") {
        return parsed.searchParams.get("v");
      }

      if (
        parsed.pathname.startsWith("/embed/") ||
        parsed.pathname.startsWith("/shorts/") ||
        parsed.pathname.startsWith("/live/")
      ) {
        return parsed.pathname.split("/")[2] || null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export default function VideoPlayer({ src, poster, title }) {
  const [error, setError] = useState(false);
  const youtubeId = getYouTubeId(src);

  useEffect(() => {
    setError(false);
  }, [src]);

  if (youtubeId) {
    return (
      <div className="video-player">
        <iframe
          className="video-player__frame"
          src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
          title={title || "Episode video"}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  if (!src) {
    return (
      <div className="video-player video-player__empty">
        <p>No video link has been added for this episode yet.</p>
      </div>
    );
  }

  return (
    <div className="video-player">
      <video
        key={src}
        className="video-player__video"
        controls
        playsInline
        preload="metadata"
        poster={poster || undefined}
        src={src}
        onError={() => setError(true)}
        aria-label={title}
      >
        <track kind="captions" />
      </video>
      {error && (
        <p className="inline-error">
          This video could not be loaded. Check the link or{" "}
          <a href={src} target="_blank" rel="noreferrer">
            open it directly
          </a>
          .
        </p>
      )}
    </div>
  );
}
