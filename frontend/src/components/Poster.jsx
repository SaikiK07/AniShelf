import { useEffect, useState } from "react";
import { initials } from "../utils/format";

export default function Poster({
  src,
  title = "",
  className = "",
  eager = false,
  ...rest
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`poster-fallback ${className}`}
        role="img"
        aria-label={title ? `${title} artwork` : "Anime artwork"}
      >
        <span>{initials(title || "AniShelf")}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={title}
      className={className}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      {...rest}
    />
  );
}
