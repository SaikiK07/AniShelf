import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { AlertTriangle, ExternalLink, MonitorPlay } from "lucide-react";

export default function VideoPlayer({
  src,
  poster,
  title,
  startAt = 0,
  onProgress,
  onEnded,
}) {
  const videoRef = useRef(null);
  const lastReportRef = useRef(0);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    setError("");
    setReady(false);
    lastReportRef.current = 0;

    if (!src) {
      video.removeAttribute("src");
      video.load();
      return undefined;
    }

    let hls;
    const isHls = /\.m3u8(\?|$)/i.test(src);
    const nativeHls = video.canPlayType("application/vnd.apple.mpegurl");

    if (isHls && !nativeHls && Hls.isSupported()) {
      hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          setError(
            "This HLS stream could not be loaded. Try another episode or open the source directly."
          );
        }
      });
    } else {
      video.src = src;
    }

    return () => {
      if (hls) hls.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [src]);

  const reportProgress = (force = false) => {
    const video = videoRef.current;
    if (!video || !onProgress) return;

    if (
      force ||
      Math.abs(video.currentTime - lastReportRef.current) >= 5
    ) {
      lastReportRef.current = video.currentTime;
      onProgress({
        currentTime: video.currentTime,
        duration: Number.isFinite(video.duration) ? video.duration : 0,
      });
    }
  };

  return (
    <div className="video-player">
      <div className="video-player__topbar">
        <span className="video-player__now">
          <MonitorPlay size={15} /> Now playing
        </span>
        <span className="video-player__quality">HD • Auto</span>
      </div>

      {src ? (
        <video
          ref={videoRef}
          className="video-player__video"
          poster={poster}
          controls
          playsInline
          preload="metadata"
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            setReady(true);
            if (
              startAt > 5 &&
              Number.isFinite(video.duration) &&
              startAt < video.duration - 10
            ) {
              video.currentTime = startAt;
            }
          }}
          onTimeUpdate={() => reportProgress(false)}
          onPause={() => reportProgress(true)}
          onEnded={() => {
            reportProgress(true);
            onEnded?.();
          }}
          aria-label={title}
        >
          <track kind="captions" />
        </video>
      ) : (
        <div className="video-player__empty">
          <AlertTriangle size={28} />
          <h3>No video source</h3>
          <p>This episode does not have a video URL yet.</p>
        </div>
      )}

      {error && (
        <div className="video-player__error">
          <AlertTriangle size={20} />
          <div>
            <strong>Stream unavailable</strong>
            <p>{error}</p>
          </div>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="btn btn--outline btn--sm"
          >
            <ExternalLink size={14} /> Open source
          </a>
        </div>
      )}

      {!ready && src && !error && (
        <div className="video-player__loading">
          <span className="spinner" />
          Preparing stream…
        </div>
      )}
    </div>
  );
}
