export function formatViews(value = 0) {
  const number = Number(value) || 0;
  if (number >= 1_000_000) return `${(number / 1_000_000).toFixed(1)}M`;
  if (number >= 1_000) return `${(number / 1_000).toFixed(1)}K`;
  return String(number);
}

export function formatDuration(seconds = 0) {
  const total = Math.max(Math.round(Number(seconds) || 0), 0);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
  }

  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

export function formatMinutes(minutes = 0) {
  const value = Number(minutes) || 0;
  if (value >= 60) {
    const hours = Math.floor(value / 60);
    const rest = value % 60;
    return rest ? `${hours}h ${rest}m` : `${hours}h`;
  }
  return `${value}m`;
}

export function formatDate(value) {
  if (!value) return "TBA";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBA";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function timeAgo(value) {
  if (!value) return "just now";
  const date = new Date(value);
  const seconds = Math.max(Math.floor((Date.now() - date.getTime()) / 1000), 0);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function initials(name = "?") {
  return String(name)
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function truncate(text = "", length = 180) {
  const value = String(text);
  return value.length > length ? `${value.slice(0, length).trim()}…` : value;
}

export function statusLabel(status) {
  return (
    {
      airing: "Airing",
      completed: "Completed",
      upcoming: "Upcoming",
    }[status] || status
  );
}

export function typeLabel(type) {
  return type || "TV";
}

export function classNames(...values) {
  return values.filter(Boolean).join(" ");
}

export function episodeLabel(episode) {
  if (!episode) return "";
  return `S${episode.season || 1} E${episode.episodeNumber}`;
}
